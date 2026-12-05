# Contract: Saved Data

Local storage key `swarm-zone:save`:

```json
{ "version": 1, "bestTime": 0, "soundOn": true }
```

- `bestTime`: finite number of seconds, 0 or more.
- `soundOn`: boolean.
- Unreadable text, unknown version or an invalid field: that value falls back to its default.
- Storage that throws on read or write is ignored; the game keeps the values in memory.
- Nothing is sent anywhere. The prototype's key `swarm-best` is not read.
