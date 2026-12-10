# nsopenstatus-sdk

Call nsOpenstatus's tools from JavaScript (Node 20 or later, or a browser), with a token from nsOpenstatus's sign-in.

```sh
npm install nsopenstatus-sdk
```

```js
import { createClient } from "nsopenstatus-sdk";

const client = createClient({ token: process.env.TOKEN });
console.log(await client.listTools());
```

## Links

- [nsOpenstatus](https://www.nsopenstatus.company)
- [Developer guide](https://www.nsopenstatus.company/developers)
- [llms.txt](https://www.nsopenstatus.company/llms.txt)
- [Sign in by code (auth.md)](https://www.nsopenstatus.company/auth.md)
- [Source](https://github.com/alifarooq9/nsopenstatus-agents)
