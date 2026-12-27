# SolarEdge node for Node-RED

This is a node for Node-RED to grab data from your SolarEdge inverter. You'll need an API key and your site ID. Talk to your solar PV installer if you need these.

## Installation

In your Node-RED directory:

```
npm install node-red-contrib-solaredge
```

## Usage

This package adds 1 input node and 1 configuration node to Node-RED.

The configuration node defines the site and comprises the following options:

  * **Site ID**: The ID of your site.
  * **API Key**: The API key used to talk to the SolarEdge monitoring API. Must be a site API key, not an account users API key.

The input node comprises the following options:

  * **Site**: The SolarEdge site, defined above.
  * **Command**: The command to run against the SolarEdge monitoring API.
  * **Interval**: The interval, in seconds, between calls to the monitoring API.

### Commands

The following commands are supported:

  * **Details**: This provides the overview of the system, including information such as the name, status, peak power, etc.
  * **Overview**: This provides data such as the lifetime energy output, current power output, etc.
  * **Current Power Flow** shows how power moves between the inverter, grid, loads and any connected battery.
  * **Inventory** lists the equipment installed at the site.

For more information on the commands, see the [SolarEdge monitoring API documentation](http://www.solaredge.com/sites/default/files/se_monitoring_api.pdf).

## License

MIT

## Development

Run `npm test` without an API key or inverter. CI tests the declared Node.js minimum and newer runtimes with deprecation warnings treated as errors, then reruns the tests inside the npm archive. Run the Test workflow manually or push a version tag starting with `v` to retain the tested archive as a GitHub Actions artifact. Publishing is a separate step.
