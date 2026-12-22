"use strict";
const DemoCase={
  "version": 1,
  "mode": "demo",
  "topic": "Port Meridian logistics watch",
  "createdAt": "2026-01-14T10:00:00Z",
  "costUSD": 0,
  "consulted": [],
  "records": [
    {
      "event": "East quay inspection",
      "at": "2026-01-14T08:00:00Z",
      "kind": "fact",
      "text": "The port notice closes the east quay for one inspection window.",
      "sources": [
        "https://port-notices.example.invalid/fixture"
      ]
    },
    {
      "event": "East quay inspection",
      "at": "2026-01-14T08:00:00Z",
      "kind": "fact",
      "text": "The port notice closes the east quay for one inspection window.",
      "sources": [
        "https://port-notices.example.invalid/fixture"
      ]
    },
    {
      "event": "East quay inspection",
      "at": "2026-01-14T08:17:00Z",
      "kind": "rumor",
      "text": "An anonymous post says all three terminals have stopped. No port-wide notice is supplied.",
      "sources": [
        "https://social-wire.example.invalid/fixture"
      ]
    },
    {
      "event": "East quay inspection",
      "at": "2026-01-14T08:40:00Z",
      "kind": "inference",
      "text": "A short gate backlog could reflect the inspection rather than a port-wide disruption.",
      "sources": [
        "https://dispatch-log.example.invalid/fixture"
      ]
    },
    {
      "event": "East quay inspection",
      "at": null,
      "kind": "countercase",
      "text": "If the west quay handles the overflow and truck queues normalize, a prolonged disruption is a weaker explanation.",
      "sources": []
    },
    {
      "event": "North yard reopening",
      "at": "2026-01-14T09:00:00Z",
      "kind": "fact",
      "text": "The north yard operator posts a reopening notice for a single gate.",
      "sources": [
        "https://yard-bulletin.example.invalid/fixture"
      ]
    },
    {
      "event": "North yard reopening",
      "at": "2026-01-14T09:12:00Z",
      "kind": "rumor",
      "text": "A repost describes all gates as open; the original notice names one gate only.",
      "sources": [
        "https://social-wire.example.invalid/fixture"
      ]
    },
    {
      "event": "North yard reopening",
      "at": null,
      "kind": "countercase",
      "text": "A later gate closure would undermine the reopening narrative.",
      "sources": []
    }
  ]
};
if(typeof module!=="undefined")module.exports=DemoCase;
