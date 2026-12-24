// Used by build-windows.sh. Node's native realpath turns the short drive letter
// back into the long path it stands for. This version leaves it alone.
const fs = require('fs');
const plain = fs.realpathSync;
fs.realpathSync.native = (path, options) => plain(path, options);
fs.realpath.native = (path, options, done) =>
  fs.realpath(path, typeof options === 'function' ? undefined : options, done ?? options);
fs.promises.realpath = async (path, options) => plain(path, options);
