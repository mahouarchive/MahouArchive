function readPost(issue) {
  if (issue.user?.login !== 'mahouarchive' || issue.state !== 'open' || issue.pull_request) return;
  const match = issue.body?.replaceAll('\r','').trim().match(/^### Header picture\n([\s\S]*?)\n### Post\n([\s\S]+)$/);
  if (!match) return;
  const header = match[1].trim();
  const url = header.match(/<img\b[^>]*?\bsrc=["'](https:\/\/[^"']+)["']/i)?.[1]
    || header.match(/!\[.*?\]\((https:\/\/\S+)\)/)?.[1]
    || header.match(/^https:\/\/\S+$/)?.[0];
  return { title: issue.title, body: match[2].trim(), url, date: issue.created_at, link: issue.html_url };
}

function renderPost(post) {
  const article = document.createElement('article');
  if (post.url) {
    const image = new Image();
    image.alt = '';
    image.loading = 'lazy';
    image.referrerPolicy = 'no-referrer';
    image.onerror = () => image.remove();
    image.src = post.url;
    article.append(image);
  }
  const title = document.createElement('h2');
  title.dir = 'auto';
  title.textContent = post.title;
  const date = document.createElement('a');
  date.href = post.link;
  date.textContent = new Date(post.date).toLocaleDateString('en', {dateStyle:'long'});
  article.append(title, date);
  for (const paragraph of post.body.split(/\n\s*\n/)) {
    const p = document.createElement('p');
    p.dir = 'auto';
    p.textContent = paragraph;
    article.append(p);
  }
  return article;
}

async function loadPosts() {
  const feed = document.querySelector('#posts');
  const status = document.querySelector('#status');
  const more = document.querySelector('#more');
  more.hidden = true;
  status.textContent = 'Loading posts…';
  try {
    const response = await fetch('https://api.github.com/repos/mahouarchive/MahouArchive/issues?creator=mahouarchive&state=open&per_page=30&page=' + page);
    if (!response.ok) throw Error();
    const entries = await response.json();
    feed.append(...entries.map(readPost).filter(Boolean).map(renderPost));
    page++;
    more.hidden = entries.length < 30;
    more.textContent = 'Older posts';
    status.textContent = feed.childElementCount ? '' : more.hidden ? 'No posts yet.' : 'No posts on this page.';
  } catch {
    status.textContent = 'Could not load posts. Try again or visit the archive on GitHub.';
    more.textContent = 'Try again';
    more.hidden = false;
  }
}
let page = 1;
document.querySelector('#more').onclick = loadPosts;
loadPosts();
