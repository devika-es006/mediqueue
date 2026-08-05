const EventEmitter = require('events');

// Single shared event bus for the whole app (event-driven processing)
class AppEventEmitter extends EventEmitter {}

const appEvents = new AppEventEmitter();

module.exports = appEvents;
