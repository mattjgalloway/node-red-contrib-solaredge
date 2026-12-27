# SolarEdge for Node-RED

Poll the SolarEdge Monitoring API from a Node-RED flow. One **SolarEdge** input node sends one request per interval and delivers the result to the next node. Several inputs can share one site configuration.

[![Test](https://github.com/mattjgalloway/node-red-contrib-solaredge/actions/workflows/test.yml/badge.svg)](https://github.com/mattjgalloway/node-red-contrib-solaredge/actions/workflows/test.yml) · [npm package](https://www.npmjs.com/package/node-red-contrib-solaredge) · [MIT license](LICENSE)

## First reading

1. Get the numeric site ID and a **site API key** from your SolarEdge administrator or installer. Use a Node.js release supported by your version of Node-RED.
2. Open **Manage palette → Install**, search for `node-red-contrib-solaredge` and install it. Alternatively, run the following in your Node-RED user directory, then restart Node-RED.

   ```sh
   cd ~/.node-red
   npm install node-red-contrib-solaredge
   ```

3. Drag **SolarEdge** onto the canvas. Open the node, add a site, enter the site ID and key, then select **Overview**. Start with the default interval of 900 seconds (15 minutes).
4. Connect the output to a **Debug** node set to display the complete message. Deploy the flow. The first request starts immediately, so no Inject node is needed.

**Keep the key private.** The site configuration stores it in the flow. Remove it from exports, screenshots and logs before sharing them.

## Choose a command

| Command | What it returns |
| --- | --- |
| Details | Site metadata such as name, status and peak power |
| Overview | Current power and energy totals |
| Current Power Flow | Power moving between the grid, loads, inverter and any battery |
| Inventory | Equipment installed at the site |

Each input polls independently. Four inputs at the default interval make about 384 requests per day, plus requests on deployment. Check your site's API quota before shortening the interval.

## Use the output

`msg.statusCode` is the HTTP status. `msg.payload` contains the parsed SolarEdge response. For example, place a Function node after **Overview** to forward the current power value, including zero.

```js
if (msg.statusCode !== 200 || !msg.payload || !msg.payload.overview) {
    return null;
}
const power = msg.payload.overview.currentPower;
if (!power || typeof power.power !== 'number') return null;
msg.payload = power.power;
return msg;
```

If you see 401 or 403, check that the key belongs to the selected site. For 429, increase the interval and check other flows sharing that key. Invalid JSON produces a warning and leaves the raw response text in the payload. A network error sets the node status to red and reports an error to Node-RED.

## Development

Run `npm test` or `node --throw-deprecation test.js` in a checkout. The tests simulate HTTPS responses and require neither credentials nor an inverter. CI checks Node 10, 22 and 24, then runs the tests again from the npm archive. Node 10 is a legacy compatibility check. Use a maintained runtime for deployments.

Run the **Test** workflow manually or push a version tag starting with `v` to download the archive from GitHub Actions. Publishing to npm is a separate step.
