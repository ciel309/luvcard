// Cloudflare Pages Function：代理 /api/card 到原站生成接口。
// 前端 index.html 里 fetch('/api/card') 会命中本函数。
export async function onRequestPost({ request }) {
  try {
    const tpl = request.headers.get('X-Card-Template') || '';
    const upstream = await fetch('https://star-card-lab.pages.dev/api/card', {
      method: 'POST',
      body: request.body,
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Card-Template': tpl,
        // 原站 Cloudflare 拦截明显非浏览器 UA，简单浏览器 UA 可过
        'User-Agent': 'Mozilla/5.0',
      },
    });
    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch (e) {
    return Response.json({ error: 'network' }, { status: 502 });
  }
}
