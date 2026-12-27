'use strict';

var assert = require('assert');
var EventEmitter = require('events').EventEmitter;
var https = require('https');
var types = {};
var site = {siteid: '123', apikey: 'abc&xyz'};
var original = https.request;
var options, response, request;

require('./solaredge')({nodes: {
    registerType: function(name, ctor) { types[name] = ctor; },
    getNode: function() { return site; },
    createNode: function(node) {
        var events = new EventEmitter();
        node.on = events.on.bind(events);
        node.close = events.emit.bind(events, 'close');
        node.log = function() { node.logged = true; };
        node.warn = function(value) { node.warning = value; };
        node.error = function(value) { node.failure = value; };
        node.status = function(value) { node.state = value; };
        node.send = function(msg) { node.message = msg; };
    }
}});

https.request = function(opts, callback) {
    options = opts;
    request = new EventEmitter();
    request.end = function() {
        response = new EventEmitter();
        response.statusCode = 200;
        response.setEncoding = function(encoding) { assert.strictEqual(encoding, 'utf8'); };
        callback(response);
    };
    return request;
};

function poll(command, check) {
    var node = new types.solaredge({command: command, interval: 900});
    try {
        assert(options instanceof URL);
        assert.strictEqual(options.origin, 'https://monitoringapi.solaredge.com');
        assert.strictEqual(options.pathname, '/site/123/' + command + '.json');
        assert.strictEqual(options.search, '?api_key=abc%26xyz');
        check(node);
    } finally {
        node.close();
    }
}

try {
    var editor = require("fs").readFileSync(__dirname + "/solaredge.html", "utf8");
    ['details', 'overview', 'currentPowerFlow', 'inventory'].forEach(function(command) {
        assert(editor.indexOf('<option value="' + command + '">') !== -1);
        poll(command, function(node) {
            response.emit('data', '{"power":');
            assert.strictEqual(node.message, undefined);
            response.emit('data', '42}');
            response.emit('end');
            assert.deepStrictEqual(node.message, {statusCode: 200, payload: {power: 42}});
            assert.strictEqual(node.logged, undefined);
            assert.deepStrictEqual(node.state, {});
        });
    });
    poll('overview', function(node) {
        response.emit('data', 'invalid');
        response.emit('end');
        assert.strictEqual(node.warning, 'Invalid JSON returned');
        assert.strictEqual(node.message.payload, 'invalid');
    });
    poll('details', function(node) {
        var error = new Error('offline');
        request.emit('error', error);
        assert.strictEqual(node.failure, error);
        assert.strictEqual(node.state.text, 'error');
    });
} finally {
    https.request = original;
}
