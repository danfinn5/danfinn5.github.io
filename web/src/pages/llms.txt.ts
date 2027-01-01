import { llmsRoute } from '@cloudflare/nimbus-docs/agent-endpoints';
export const { GET } = llmsRoute({ body: text => text.replaceAll('http://localhost:4321/', '/') });
