import { markdownRoute } from '@cloudflare/nimbus-docs/agent-endpoints';
export const { GET, getStaticPaths } = markdownRoute({ body: text => text.replaceAll('http://localhost:4321/', '/') });
