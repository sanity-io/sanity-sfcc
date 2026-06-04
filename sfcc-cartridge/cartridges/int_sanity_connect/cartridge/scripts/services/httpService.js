var LocalServiceRegistry = require('dw/svc/LocalServiceRegistry');

/**
 * Initializes a new HTTP service to perform API calls.
 * @returns {dw.svc.HTTPService} The service object.
 */
module.exports.init = function init() {
  var initService = LocalServiceRegistry
    .createService(
      'sanity.http.api',
      {
        createRequest: function createRequest(service, params) {
          // eslint-disable-next-line max-len
          service.addHeader('Content-Type', 'application/json');
          return params;
        },
        parseResponse: function parseResponse(_service, client) {
          return {
            headers: client.responseHeaders,
            statusCode: client.statusCode,
            response: client.text
          };
        },
        filterLogMessage: function filterLogMessage(message) {
          if (!message) return message;
          return String(message)
            .replace(/Authorization:\s*Bearer\s+\S+/gi, 'Authorization: Bearer ***REDACTED***')
            .replace(/("?(?:api[_-]?)?token"?\s*[:=]\s*"?)[^"&\s,}]+/gi, '$1***REDACTED***');
        }
      }
    );

  return initService;
};
