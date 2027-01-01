import { markdownRoute } from '@cloudflare/nimbus-docs/agent-endpoints';

export const { GET, getStaticPaths } = markdownRoute({
  body(text, { params }) {
    // A résumé should start with the name, without the documentation index preamble.
    if (params.slug === 'resume') {
      const heading = text.search(/^# /m);
      if (heading < 0) throw new Error('Missing résumé heading');
      return text.slice(heading);
    }
    return text.replaceAll('http://localhost:4321/', '/');
  },
});
