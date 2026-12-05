# Why did I build Corridora?

I founded Corridora because I wanted to make troubleshooting a little easier. Figuring out what “easier” meant was not easy. So I looked back over more than 25 years of building software and managing teams and made a list of things that kept getting in the way.

- Getting one monitoring platform up and running could take real work. Then I’d do it again for the frontend, the backend, the logs, the traces. You get the idea.
- Once the data started flowing, everything was screaming for my attention.
- Troubleshooting as a team meant sharing a chart in chat, explaining it in an email, then explaining it again in another chat. By the time someone took over, they had the screenshot and a perfectly reasonable question. “What am I looking at?”
- As a manager, I wanted status updates. So did leadership and support. Every time I asked, someone had to pause the investigation to bring me up to speed.
- More recently, I’ve watched AI agents look in the wrong places and draw connections the evidence didn’t support.

I initially focused on the handoff. I wanted the next person to know what we’d checked, what we’d learned, and why we’d changed direction. In Corridora, we keep that in a **Thread**, a shared record of an investigation. Each step you save is a **Stitch**. It might include a dashboard view, a query, or a note about what you found.

Sometimes the most useful Stitch is a dead end. “We checked the database during the slowdown, and query times stayed flat” gives the next person a reason to look elsewhere. If you’re on your own at three in the morning, troubleshooting a service you’ve barely touched, that’s a pretty good thing to know.

The Thread also gives your teammates, your manager, or your VP a place to check in. If your manager wants to know what you’ve found in the last ten minutes, they can read the Thread or ask their connected agent for an update. As someone who’s asked for that update, I like being able to get an answer without breaking someone’s concentration.

Through Corridora’s Model Context Protocol (MCP) server, a connected agent can read the Thread and query your telemetry. If the agent thinks the database caused the slowdown, you can ask which query it ran and what it found. Then you can check its answer against the evidence already in the Thread and save anything that helps move the investigation forward.

Once you’ve verified the fix, you can pull together the Stitches that explain what happened, what you changed, and how you knew it worked. That gives you the bones of a curated runbook. If you do full retrospective on incidents, it's easy to generate while the details are still fresh.

Of course, none of that helps if getting your data into the system is a project in itself. That’s why OpenTelemetry is central to Corridora. If you already use OpenTelemetry, you can send signals to Corridora alongside your existing monitoring tools or use our Fan Out to send to your current system. We still accept your freeform and non-standard signals - you can transform and adapt with Ingest Rules. The OpenTelemetry SDK RUM script is still a drop-in tag and works a little differently than a regular RUM beacon. But with full browser instrumentation and trace context in place, you can follow a slow request from the user’s browser into the backend and see where it spent its time.

I want teams to be able to use the telemetry they’ve already invested in and spend their time on the questions that brought them there. What happened? What did we do about it? How do we know it worked?

We’re just getting started. I hope you’ll join us during the preview and see how much easier that troubleshooting can be.
