# nsopenstatus-cli

The `nsopenstatus` command: sign in to nsOpenstatus by code, list and call its tools, read its pages. It prints JSON; exit codes: 0 ok, 1 the app refused, 2 usage, 3 not signed in.

```sh
npx -y nsopenstatus-cli login --email you@example.com
npx -y nsopenstatus-cli tools
npx -y nsopenstatus-cli call <tool> key=value
npx -y nsopenstatus-cli read /
npx -y nsopenstatus-cli --help
```

## Links

- [nsOpenstatus](https://www.nsopenstatus.company)
- [Developer guide](https://www.nsopenstatus.company/developers)
- [llms.txt](https://www.nsopenstatus.company/llms.txt)
- [Sign in by code (auth.md)](https://www.nsopenstatus.company/auth.md)
- [Source](https://github.com/alifarooq9/nsopenstatus-agents)
