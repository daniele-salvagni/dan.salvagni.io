---
issue: 21

title: "re:Invent 2026: my journey, and what's new about AI"
description: "At re:Invent 2026, AWS split AI work into parts and matched each to the right resource: a chip just for decode, model routing in Bedrock, and DuckDB from laptop to Athena. Plus my trip from Zurich to LA, Las Vegas and DC."
pubDate: 2026-12-10
status: evergreen
draft: false
starred: true
---

For most people, re:Invent does not start in Las Vegas. It starts with a long flight from somewhere in the world, and often with a couple extra days to revocer from it. Mine started in Zurich, with a flight to Los Angeles a couple days before the conference.

![Badge](/img/blog/road-to-reinvent-2026/badge.webp 'My AWS re:Invent 2026 Badge.')

Many of this year launches seemed focused on features allowing agents to run more reliably in production: they get their own identity, budgets, rules they cannot break, business context, faster inference, and more. If you only care about this part, you can jump straight to [the launches](#what-reinvent-2026-says-about-aws), otherwise, keep reading for some travel suggestions you might enjoy next year :)

As for the trip, the first stop was at Los Angeles, a couple days early to beat the jet lag. Hollywood Boulevard, the Griffith Observatory, Santa Monica, Venice Beach were all obvious stops.

![Hollywood sign from the Griffith Observatory](/img/blog/road-to-reinvent-2026/hollywood-sign.webp 'A view of the Hollywood sign from the Griffith Observatory. It went up in 1923 as an ad for a housing development.')

![Santa Monica Pier with its amusement rides](/img/blog/road-to-reinvent-2026/santa-monica-pier.webp 'Santa Monica Pier with its amusement rides, which was the end of Route 66 starting from Chicago.')

![Venice Canals](/img/blog/road-to-reinvent-2026/venice-canals.webp 'Abbot Kinney built "Venice of America" in 1905, with canals copied from Venice in Italy.')

![Venice Beach](/img/blog/road-to-reinvent-2026/venice-beach.webp 'Venice Beach, after a short walk from Santa Monica, followed by an iconic sunset. Even in December, just a T-shirt was enough for walking around.')

The day before the conference was for the ~300 miles road trip to Vegas, with stops at the Calico ghost town (plus a great breakfast at the nearby [Peggy Sue's](https://maps.app.goo.gl/dfJUYzynwxsk1JLC6), if you don't count calories) and later at the Hoover Dam.

![Calico Ghost Town](/img/blog/road-to-reinvent-2026/calico-ghost-town.webp 'Calico ghost town in the Mojave. It was built during a silver rush in the 1880s, and later restored in the 1950s.')

![Hoover Dam](/img/blog/road-to-reinvent-2026/hoover-dam.webp 'Hoover Dam, on the Nevada–Arizona border. Interestingly, each intake tower has a clock for its state, and the delta is not constant as Arizona skips daylight savings. The white band on the rock shows how far Lake Mead has dropped.')

And finally... Las Vegas.

![The Welcome to Fabulous Las Vegas sign](/img/blog/road-to-reinvent-2026/welcome-sign.webp 'Fun fact: it is not actually Las Vegas, but the city of Paradise.')

## What re:Invent 2026 says about AWS

The conference felt huge, as were the casinos. The warnings about bringing comfortable shoes were not joking. 20-30k steps each day have been the norm for me, peaking at 40k. Everything you see looks close because of its scale, but its always at least 20 minutes away. After a week I still kept falling for this trick.

![AWS Certification Lounge](/img/blog/road-to-reinvent-2026/certification-lounge.webp 'The certification lounge, my main pit stop between sessions for food, drinks and charging batteries.')

My strategy has been to pick one main venue based on my main priority for that day, and stick to it or the closest ones for the rest. I ended up spending most of my time around The Venetian, Ceasars Forum, Wynn, and Encore.

![AWS logo at The Venetian](/img/blog/road-to-reinvent-2026/aws-sign.webp 'One of the main entry points at The Venetian.')

With hundreds of sessions, it was very hard to pick one, as you are always giving up on something else equally interesting. The Keynotes are all worth a watch not only for the new services, but also because as a whole they let you see the direction AWS is heading into. And finally, I think that some of the most valuable time I spent was talking with other people, especially from AWS, about specific real challenges in the main Expo hall.

The following is my pick of the most impactful announcements revolving around the Generative AI and related Data topics.

### Trainium3SR: a chip just for decode

![Trainium3SR System as showcased in the Expo hall](/img/blog/road-to-reinvent-2026/trainium3sr-server.webp)

AWS presented a system which paris Trainium3 with a new SRAM-based chip. The Trainium3 handles reading the prompt (prefill), while the SRAM chip writes the answer one token at a time (decode).

Trainium3SR is a great optimization because of the asymmetry of inference. Prefill is compute-bound, where the model processess all prompt tokens at once and runs large matrix multiplications. Decode, instead, is memory-bandwidth-bound. The model has to process one token per step for each request. It reads all the weights and the KV cache content for each token, but does little math with them, and most of the time is spent waiting for memory.

_Status: limited preview._

### Amazon Ergo: open weights from AWS

![Amazon Ergo announcement](/img/blog/road-to-reinvent-2026/slide-ergo.webp)

Ergo is Amazon's new model for coding and agentic work. It is a 1.1 trillion parameter mixture-of-experts model, with 55 billion active parameters per token, and the BF16 weights are about 2.2 TB. Its weights are [open on Hugging Face](https://huggingface.co/Amazon-FMR/Ergo) and it does have a fair Bedrock pricing of $1 per million input tokens and $3 per million output tokens.

Finally an open model which can compete with chinese alternatives, and that can be used both in bedrock (serverless) and on custom hardware.

_Status: generally available._

### Bedrock Gateway and smart routing

![Bedrock Gateway announcement](/img/blog/road-to-reinvent-2026/slide-bedrock-gateway.webp)

As a long awaited feature, Bedrock Gateway allows setting dollar budgets per user, group or IAM role, blocking requests before they reach the model as the budget runs out. Smart routing can send each request to a different model in the same family, based on how complex the task is and on the prompt cache state.

Cost and model choice can now move out of your code and into a managed layer. It is possible to run the router in shadow mode too, to see first what it would choose. AWS claims 40-50% lower cost rather than always using the largest model.

_Status: both in gated preview._

### AWS Context: bad context costs tokens

![AWS Context announcement](/img/blog/road-to-reinvent-2026/slide-aws-context.webp)

AWS Context is a graph of what your data means, built from the data catalog, documents and business apps. Agents can query it through an API or MCP.

In the keynote demo, two agents got the same question, data and model. The agent with Context available gave the right answer with less than half the tool calls, and under 25% of the tokens.

Data quality is an inference cost, and creating and storing graphs is now free.

_Status: generally available._

### DuckDB in Athena

![DuckDB Scales in Athena](/img/blog/road-to-reinvent-2026/slide-duckdb-athena.webp)

This is the first re:Invent after AWS acquired DuckDB Labs. Athena now runs on DuckDB, and DuckDB Scales can split one query across many machines. AWS plans to make DuckDB SQL the common dialect across its analytics services, including EMR and Redshift.

Agents often send many small, bursty queries. With a single engine and dialect, a query you write on your laptop can run at scale in Athena.

Most queries no longer need a cluster anyway. Servers have about 50 times the cores and memory they had in 2007, and DuckDB optimizations uses nearly all of them. A MacBook was able to group 3 billion rows in 2 seconds in the live demo. AWS says that over 95% of queries fit on one machine. For the rest, Athena now runs DuckDB Scales with no changes.

_Status: preview._

### Also worth a look

Many other announcements are worth a mention, here are a few more:

- Aurora PostgreSQL database branching (preview): one masked copy of production per agent or pull request, available in seconds.
- AWS Greenlight and IAM for agents (preview): the main theme of the week for many. They give agents rules they cannot break and their own identity.
- S3 Files for agents in AgentCore Runtime and Lambda MicroVMs, with no VPC setup.

AWS shipped its own model, and gave the weights away. That tells you where it thinks the value _is not_. The money went to the layers around the model itself: a chip built specifically for decode, the infrastructure for routing and governance, and the data layers your agents can leverage.

---

AWS re:Play party at the Allegiant Stadium closed the week, where I really enjoyed the St. Vincent concert in particular. Also took the chance to visit Freemont Street on the last day in Vegas.

![St. Vincent concert at the Allegiant Stadium during re:Play](/img/blog/road-to-reinvent-2026/replay-st-vincent.webp 'St. Vincent concert at the Allegiant Stadium during re:Play.')

![Fremont Street at night](/img/blog/road-to-reinvent-2026/fremont-street.webp 'Fremont Street, the last night in Vegas. This is the old downtown, and unlike the Strip, it is actually inside the City of Las Vegas.')

The trip home went through Washington DC, visiting the main monuments and the Smithsonian's National Air and Space Museum before the flight to Zurich.

![View from the Lincoln Memorial over the Reflecting Pool to the Washington Monument](/img/blog/road-to-reinvent-2026/washington-monument.webp 'One grey day in Washington DC on the way home. The color change on the Washington monument marks a 20-year pause in its construction.')

![The Apollo 11 Command Module](/img/blog/road-to-reinvent-2026/apollo-11-command-module.webp 'The Apollo 11 Command Module at the Smithsonian’s National Air and Space Museum.')

![Cloudy day above Zurich](/img/blog/road-to-reinvent-2026/zurich-clouds.webp 'And finally back in Zurich (somewhere, under the clouds).')

I still can feel the 200k+ steps, but I would do it again.
