process.env.NEXT_SKIP_TYPECHECK = '1';
process.argv = [process.execPath, require.resolve('next/dist/bin/next'), 'build'];
require('next/dist/bin/next');
