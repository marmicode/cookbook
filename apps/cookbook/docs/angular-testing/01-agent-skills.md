---
title: Agent Skills
description: 'Give your coding agents the Pragmatic Angular Testing skill: fakes over mocks, widest narrow tests, and DOM-first component testing with Vitest.'
sidebar_label: 🤖 Agent Skills
sidebar_class_name: new-chapter
slug: /angular/testing/agent-skills
---

import { CalloutBanner } from '@site/src/components/callout-banner';
import { ExternalLink } from '@site/src/components/external-link';

Coding agents default to whatever testing patterns are most common on the internet: `beforeEach` + `let`, `fixture.whenStable()`, `fixture.componentInstance`, `vi.mock()`, and brittle spy objects.

The **`angular-testing`** skill encodes the **Pragmatic Angular Testing** approach from this cookbook so your coding agents write, fix, and review Angular tests the right way from the start.

## Installation

Install just the `angular-testing` skill:

```sh
npx skills add marmicode/skills --skill angular-testing
```

Or install the full <ExternalLink href="https://github.com/marmicode/skills" medium="in-article" content="agent-skills-repo">Marmicode Skills</ExternalLink> collection (which also includes the <ExternalLink href="https://chartedcoding.dev" medium="in-article" content="agent-skills-charted-coding">Charted Coding</ExternalLink> test-first approach):

```sh
npx skills add marmicode/skills
```

## What It Teaches Your Agent

The skill keeps your agent aligned with the principles and recipes in this cookbook:

- **The Widest Narrow Test**: uses real child components, real services, and real stores by default, replacing only slow, complex, or non-deterministic boundaries ([Beyond Unit vs. Integration](/angular/testing/beyond-unit-vs-integration)).
- **Fakes over Mocks**: fakes adapters you own (e.g. HTTP repositories) instead of `vi.mock()`, `vi.spyOn(...).mockReturnValue()`, or mocking third-party libraries ([Fake It Till You Mock It](/angular/testing/fake-it-till-you-mock-it) & [How to Cook a Fake](/angular/testing/how-to-cook-a-fake)).
- **Through the DOM, without the Fixture**: mounts components with Angular `bindings` (`inputBinding`, `outputBinding`, `twoWayBinding`), ignores the returned fixture, and interacts through accessible locators (`page.getByRole`, `page.getByLabelText`) with retrying assertions ([Vitest Browser Mode](/angular/testing/vitest-browser-mode)).
- **Readable Test Design**: composable setup functions (`mountX()`, `createX()`) instead of `beforeEach` + `let`, object mothers for test data, literal expectations, and zero conditionals or loops.
- **Signals, Routing, and Time**: dedicated reference guides for services, signals, resources, router/guards, and Vitest fake timers ([Controlling Time in Tests](/angular/testing/controlling-time-in-tests)).

## How to Use It

Once installed, the skill activates automatically whenever you ask your agent to:

- **Write new tests** for components, services, signals, guards, routing, or timer-based behavior.
- **Fix slow or flaky tests** or replace mocks and spies with fakes.
- **Review existing tests**: the skill includes a prioritized review rubric that flags false confidence, implementation coupling, synchronization hacks (`detectChanges`, `whenStable`, `TestBed.tick`), and test design issues.

:::tip
For the full `SKILL.md`, reference guides, and complete passing example specs, check out the <ExternalLink href="https://github.com/marmicode/skills" medium="in-article" content="agent-skills-source">marmicode/skills</ExternalLink> repository on GitHub.
:::

<CalloutBanner intro="Want to master the principles behind the skill yourself?" />
