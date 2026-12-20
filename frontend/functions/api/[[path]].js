export async function onRequest({ request, env }) {
  return env.WORDNOTE_API.fetch(request);
}
