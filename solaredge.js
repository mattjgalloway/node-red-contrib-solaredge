var https = require('https');

module.exports = function(RED) {

    var API_BASE = "https://monitoringapi.solaredge.com";

    function SolarEdgeSite(n) {
        RED.nodes.createNode(this, n);

        this.siteid = n.siteid;
        this.apikey = n.apikey;
    }
    RED.nodes.registerType("solaredge-site", SolarEdgeSite);

    function SolarEdgeNode(n) {
        RED.nodes.createNode(this, n);

        var node = this;
        node.site = RED.nodes.getNode(n.site);
        node.interval = n.interval;
        node.command = n.command;
        node.timer = {};
        
        function fetchData() {
            node.timer = setTimeout(fetchData, node.interval * 1000);

            var url = new URL(API_BASE);
            url.pathname = '/site/' + node.site.siteid + '/' + node.command + '.json';
            url.searchParams.set('api_key', node.site.apikey);

            var request = https.request(url, function(res) {
                res.setEncoding('utf8');

                var msg = {};
                msg.statusCode = res.statusCode;
                msg.payload = "";

                res.on("data", function(chunk) {
                    msg.payload += chunk;
                });

                res.on("end",function() {
                    try { msg.payload = JSON.parse(msg.payload); }
                    catch(e) { node.warn("Invalid JSON returned"); }
                    node.send(msg);
                    node.status({});
                });
            });

            request.on("error", function(err) {
                node.error(err);
                node.status({ fill: "red", shape: "dot", text: "error" });
            });

            request.end();
        }

        node.on("close", function(){
            if (node.timer) {
                clearTimeout(node.timer);
            }
        });

        fetchData();
    }
    RED.nodes.registerType("solaredge", SolarEdgeNode);

};
