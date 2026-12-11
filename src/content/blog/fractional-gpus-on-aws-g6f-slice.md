---
issue: 22

title: "Fractional GPUs on AWS: what a G6f slice really is"
description: "G6f provides a fraction of an NVIDIA L4. It is a time-sliced vGPU, so you get the whole chip, some of the time. Here are some rough measurements about this slice."
pubDate: 2026-12-08
status: growing
draft: false
---

A g6f.large instance gives you 1/8 of an NVIDIA L4 for about $0.25 an hour in Frankfurt, which is about a quarter of the price of a g6.xlarge. If you just need to serve some small model, that's not a bad deal. In the [ECS docs](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/managed-instances-gpu.html) those instances are referred to as _"hardware-partitioned GPU slices with dedicated GPU memory and compute"_. They never get into more detail. I felt like "hardware-partitioned" was used in a looser sense than someone might think, and that compute was probably time-slicing as opposed to something like MIG. As it turns out, that's exactly what it is.

The G6f family was announced in July 2025 in three fractions: 1/8 (3 GB), 1/4 (6 GB) and 1/2 (12 GB). From August 2026, ECS can schedule onto them using a decimal GPU value, so that `0.25` would land on a g6f.2xlarge. ECS also recently added [GPU sharing with NVIDIA MPS](https://aws.amazon.com/about-aws/whats-new/2026/10/amazon-ecs-gpu-sharing-nvidia-mps/) in October 2026, which shows that AWS keeps adding managed ways to slice GPUs.

## How the NVIDIA L4 is cut

The L4 does not support MIG, so AWS has no way to split all of the chip resources in space. The following is an excerpt of what `nvidia-smi -q` shows from a g6f.large:

```
$ nvidia-smi -q
    Product Name               : NVIDIA L4-3Q
    Product Brand              : NVIDIA RTX Virtual Workstation
    MIG Mode
        Current                : N/A
    GPU Virtualization Mode
        Virtualization Mode    : VGPU
    FB Memory Usage
        Total                  : 3072 MiB
        Reserved               : 664 MiB
        Free                   : 2409 MiB
```

The Virtualization Mode is vGPU. In this case the hypervisor gives a fixed block of GPU memory to each VM, and they take turns for compute, which is shared in time.

NVIDIA's vGPU has [three schedulers](https://docs.nvidia.com/vgpu/latest/grid-vgpu-user-guide/changing-vgpu-scheduling-policy.html). **Best effort** is the default, trying to give unused idle time to whoever needs it. **Equal share** splits between the VMs that are running, which means your speed would change as neighbors start and stop. **Fixed share** gives each VM its own slot whether it uses it or not. For an AWS managed instance, it's pretty obvious that fixed share is the strategy which would make the most sense.

## Making it boot

I had some issues with my first attempts. I started, as usual, with the Deep Learning Base OSS Nvidia Driver GPU AMI (Amazon Linux 2023). This was a mistake, as its [documentation](https://docs.aws.amazon.com/dlami/latest/devguide/aws-deep-learning-ami-gpubaseoss-al2023-2026-07-29.html) lists G6, but not G6f. On a g6f.large, the instance boots, but `nvidia-smi` cannot find the driver. The kernel log says that _"The NVIDIA vGPU ... installed in this system is not supported by open nvidia.ko"_. It looks like the open kernel module refuses the vGPU on a G6f, and [someone on NVIDIA's forum](https://forums.developer.nvidia.com/t/nvidia-driver-not-working-ubuntu-24-04-aws-ec2-l4-gpu/369133) hit the same problem with Ubuntu driver packages.

This is not my first time with a similar problem, and again [AWS GRID driver guide](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/nvidia-GRID-driver.html) is the right starting point. The issue now is that it runs the installer with default options, and the default is now the open module since driver R560. On Ubuntu 24.04 I got _"Failed to enable MSI-X"_. [NVIDIA GPU Operator troubleshooting](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/troubleshooting.html) links that error to nouveau (the open-source NVIDIA driver) being loaded.

What worked, in the end:

1. Install the GRID driver from `s3://ec2-linux-nvidia-drivers/`.
2. Pass `--kernel-module-type=proprietary` to the installer
3. Disable nouveau: blacklist it in `/etc/modprobe.d/`, add `rdblacklist=nouveau` to the kernel command line, reboot

## Measuring the slice

I ran some simple tests on a g6f.large and on a g6.xlarge with a full L4, both using Ubuntu 24.04 and the same GRID driver. On the g6.xlarge, `nvidia-smi` reports the L4 in pass-through mode, which will be our baseline.

| Test | g6.xlarge (full L4) | g6f.large (1/8) | Ratio |
|---|---|---|---|
| Visible SMs | 58 | 58 | 1 |
| Allocatable Memory | 22,336 MiB | 2,176 MiB | 0.097 |
| Copy bandwidth | 230 GB/s | 26.4 GB/s | 0.115 |
| FP16 matmul, 30 min | 44.2 TFLOPS | 8.48 TFLOPS | 0.192 |
| Tiny GPU call, p50 / p99 | 14 µs / 31 µs | 37 µs / 14.7 ms | |
| On-Demand price | $1.01/h | $0.25/h | 0.251 |

![Bar chart of the g6f.large divided by the g6.xlarge](/img/blog/g6f-an-eighth-of-a-gpu/ratios.webp "Measuring 1/8 of an L4 relative to a full one. Treat this as napkin math, not like an accurate benchmark.")

The g6f.large sees all 58 SMs. The [ECS docs](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/managed-instances-gpu.html) call G6f "hardware-partitioned GPU slices", but the compute is not split in space. **You get the whole chip, some of the time**.

Regarding memory, I was able to allocate 2176 MiB before CUDA refused, which is about 70% of what is advertised. On a full L4, the same test reached 22336 MiB, or 97% of the 23034 MiB that `nvidia-smi` reports.

---

At this point, I was curious if I could actually observe this time slicing from the instance. For this, I used a simple latency test which timed 20000 tiny GPU calls. Each call simply adds 1 to a tensor and waits for the GPU to finish:

```python
x = torch.zeros(1, device="cuda")
t0 = time.perf_counter()
x.add_(1)                 # one tiny kernel
torch.cuda.synchronize()  # block until the GPU has run it
latency = time.perf_counter() - t0
```

The work is tiny on purpose, mostly fixed overhead. In this case, a slow call would mean that the GPU was not available, not that the work was hard. On the full L4, the slowest call took 104 µs (14 µs median). On the g6f.large, about 2% of the calls **took around 14.7 ms** (37 µs median). Those slow calls were 88% of the run time, which is close to the 7/8 slices where we don't have access to compute.

![Latency over time](/img/blog/g6f-an-eighth-of-a-gpu/latency-over-time-log.webp "Every GPU call in the first 100 ms of the trace. The latency axis is logarithmic. This is a separate test where logging introduced slightly more latency.")

So it looks like we have 8 equal slots of 2.08 ms, which matches [this example](https://docs.nvidia.com/vgpu/latest/grid-vgpu-user-guide/changing-vgpu-scheduling-policy.html#vgpu-scheduler-state-information-for-a-running-vm) from the NVIDIA documentation:

```
nvidia-smi vgpu -ss
GPU 00000000:65:00.0
    Active vGPUs                          : 1
    Scheduler Policy                      : Equal Share
    Average Factor                        : 33
    Time Slice(ns)                        : 2083333
```

The following is also a plot of the Matmul test. It is interesting to see that the full L4 reached its 72 W power limit within seconds, and it then ran at 800 MHz. During the copy test, it did instead stay under the limit at 2040 MHz. I wonder if the slice would see similar drops in case of busy neighbors.

![Line chart of FP16 matmul TFLOPS over 30 minutes](/img/blog/g6f-an-eighth-of-a-gpu/matmul-30min.webp "FP16 matmul, one point per second, 30 minutes on each instance.")

All considered, fractional instances are great if you don't have a reason to pay for a full instance, as they give you options which were not available before. But if you run a lot of inference, you might consider partitioning the GPUs yourself to save on costs.
