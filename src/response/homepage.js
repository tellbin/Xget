// SPDX-License-Identifier: AGPL-3.0-or-later
import { PLATFORM_CATALOG } from '../config/platform-catalog.js';
import { getPlatformPathPrefix } from '../routing/platform-index.js';
import { HOME_PAGE_URL } from '../routing/resolve-target.js';

/** @type {Record<string, Record<string, string>>} 平台展示名按用途分组，地址和前缀由路由提供。 */
const groups = {
  代码与模型: {
    gh: 'GitHub',
    gist: 'GitHub Gist',
    gl: 'GitLab',
    gitea: 'Gitea',
    codeberg: 'Codeberg',
    sf: 'SourceForge',
    aosp: 'AOSP',
    hf: 'Hugging Face',
    civitai: 'Civitai'
  },
  软件包: {
    npm: 'npm',
    pypi: 'PyPI',
    'pypi-files': 'PyPI Files',
    conda: 'conda',
    'conda-community': 'conda 社区',
    maven: 'Maven',
    apache: 'Apache',
    gradle: 'Gradle',
    homebrew: 'Homebrew',
    'homebrew-api': 'Homebrew API',
    'homebrew-bottles': 'Homebrew Bottles',
    rubygems: 'RubyGems',
    cran: 'CRAN',
    cpan: 'CPAN',
    ctan: 'CTAN',
    golang: 'Go 模块',
    nuget: 'NuGet',
    crates: 'Rust Crates',
    packagist: 'Packagist',
    flathub: 'Flathub'
  },
  'Linux 发行版': {
    debian: 'Debian',
    ubuntu: 'Ubuntu',
    fedora: 'Fedora',
    rocky: 'Rocky Linux',
    opensuse: 'openSUSE',
    arch: 'Arch Linux'
  },
  其他资源: { arxiv: 'arXiv', fdroid: 'F-Droid', jenkins: 'Jenkins 插件' },
  容器注册表: {
    'cr-docker': 'Docker Hub',
    'cr-quay': 'Quay.io',
    'cr-gcr': 'Google GCR',
    'cr-mcr': 'Microsoft MCR',
    'cr-ecr': 'Amazon ECR',
    'cr-ghcr': 'GitHub GHCR',
    'cr-gitlab': 'GitLab Registry',
    'cr-redhat': 'Red Hat',
    'cr-oracle': 'Oracle',
    'cr-cloudsmith': 'Cloudsmith',
    'cr-digitalocean': 'DigitalOcean',
    'cr-vmware': 'VMware',
    'cr-k8s': 'Kubernetes',
    'cr-heroku': 'Heroku',
    'cr-suse': 'SUSE',
    'cr-opensuse': 'openSUSE Registry',
    'cr-gitpod': 'Gitpod'
  },
  'AI 推理': {
    'ip-openai': 'OpenAI',
    'ip-anthropic': 'Anthropic',
    'ip-gemini': 'Gemini',
    'ip-vertexai': 'Vertex AI',
    'ip-cohere': 'Cohere',
    'ip-mistralai': 'Mistral AI',
    'ip-xai': 'xAI',
    'ip-githubmodels': 'GitHub Models',
    'ip-nvidiaapi': 'NVIDIA API',
    'ip-perplexity': 'Perplexity',
    'ip-braintrust': 'Braintrust',
    'ip-groq': 'Groq',
    'ip-cerebras': 'Cerebras',
    'ip-sambanova': 'SambaNova',
    'ip-siray': 'Siray',
    'ip-huggingface': 'HF Inference',
    'ip-together': 'Together',
    'ip-replicate': 'Replicate',
    'ip-fireworks': 'Fireworks',
    'ip-nebius': 'Nebius',
    'ip-jina': 'Jina',
    'ip-voyageai': 'Voyage AI',
    'ip-falai': 'Fal AI',
    'ip-novita': 'Novita',
    'ip-burncloud': 'Burncloud',
    'ip-openrouter': 'OpenRouter',
    'ip-poe': 'Poe',
    'ip-featherlessai': 'Featherless AI',
    'ip-hyperbolic': 'Hyperbolic'
  }
};

const examples = [
  ['gh', 'GitHub', 'microsoft/vscode/archive/refs/heads/main.zip'],
  ['hf', 'Hugging Face', 'microsoft/DialoGPT-medium/resolve/main/pytorch_model.bin'],
  ['npm', 'npm', 'react/-/react-18.2.0.tgz'],
  ['cr-docker', 'Docker Hub', 'v2/library/nginx/manifests/latest'],
  ['ip-openai', 'OpenAI', 'v1/chat/completions']
];

/**
 * 按当前实例地址渲染中文转换指南，不将请求路径或查询参数写入页面。
 * @param {URL} url - 当前请求地址。
 * @param {string} nonce - 本次响应允许执行的内联样式与脚本标识。
 * @returns {string} 包含本地转换器和平台速查表的完整 HTML。
 */
export function renderHomepage(url, nonce) {
  const origin = url.origin
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('"', '&quot;');
  const rows = Object.entries(groups).flatMap(([group, platforms]) =>
    Object.entries(platforms).map(([key, name]) => {
      const prefix = getPlatformPathPrefix(key);
      // Crates 的 API 路径由路由补齐，Homebrew 的镜像则与普通 GHCR 共享域名。
      const sharedPath = key === 'homebrew-bottles' ? 'v2/homebrew/' : '';
      const base = PLATFORM_CATALOG[key] + (key === 'crates' ? '/api/v1/crates' : '');
      const source = `${base}/${sharedPath}`;
      return `<tr data-group="${group}" data-source="${source}" data-target="${prefix}${sharedPath}">
        <th scope="row">${name}</th><td><code>${prefix}</code></td>
        <td>${source}…</td><td>${origin}${prefix}${sharedPath}…</td></tr>`;
    })
  );
  const samples = examples.map(
    ([key, name, path]) => `<button data-url="${PLATFORM_CATALOG[key]}/${path}">${name}</button>`
  );

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Xget URL 转换器 · URL 转换规则指南</title>
<style nonce="${nonce}">
* { box-sizing: border-box }
[hidden] { display: none !important }
body { margin: 0; background: linear-gradient(#e9f2ff, #f7f9fc 520px) no-repeat #f7f9fc; color: #15223a; font: 15px/1.6 system-ui, "Microsoft YaHei", sans-serif }
header { background: white; border-bottom: 1px solid #e2e7ef }
nav, main { width: min(1080px, 92%); margin: auto }
nav, a, .brand, .toolbar, .examples, .filters, #copy, h2, .filters label, .line, .instance, .source, .result { display: flex; align-items: center }
nav { height: 68px; gap: 26px }
.brand { gap: 9px; font-size: 23px; font-weight: 750; letter-spacing: -.9px; margin-right: auto }
a { gap: 7px; font-size: 14px; text-decoration: none; color: #43536b }
a:hover { color: #2258d9 }
svg { flex: none; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linejoin: round; stroke-linecap: round }
main { padding: 32px 0 60px }
h1, h2, p { margin: 0 }
h1, .intro { text-align: center }
h1 { font-size: 36px; line-height: 1.3; letter-spacing: -.8px }
h1 span { color: #275cef }
.intro { margin: 8px 0 24px; color: #526680 }
button, input, textarea, select { font: inherit; color: inherit }
button, select { cursor: pointer }
button { background: none; border: 0; padding: 0 }
:focus-visible { outline: 3px solid #6096ff; outline-offset: 2px }
.converter { padding: 24px; background: white; border: 1px solid #d8e3f3; border-radius: 16px; box-shadow: 0 6px 22px #2345740a }
.line { justify-content: space-between; gap: 12px; margin-bottom: 12px }
.line > label:first-child { font-weight: 650; font-size: 16px }
.instance { gap: 9px; font-size: 13px; color: #586b83 }
#instance { width: 232px; border: 1px solid #dbe3ee; background: #f7f9fc; color: #2f4a70; border-radius: 7px; padding: 5px 10px; font: 14px/1.5 Consolas, monospace }
.source { gap: 12px; padding: 14px 16px; border: 1px solid #b7c8e1; border-radius: 9px; color: #667d9f }
.source:focus-within, .filters label:focus-within { border-color: #356af3; box-shadow: 0 0 0 3px #e5edff }
textarea { min-width: 0; flex: 1; padding: 0; border: 0; color: #14243e; resize: none; field-sizing: content; min-height: 26px; max-height: 128px; font-size: 16px; overflow-wrap: anywhere }
textarea:focus-visible, .filters input:focus-visible { outline: 0 }
textarea::placeholder, input::placeholder { color: #6c7b91 }
#clear { font-size: 14px; color: #325eb6 }
.examples { gap: 8px; flex-wrap: wrap; margin: 14px 0 20px; font-size: 13px; color: #61718b }
.examples button { padding: 4px 10px; background: #f1f5fc; border-radius: 6px; color: #34527f; font-weight: 500 }
.examples button:hover { color: #1748ba; background: #e1ebff }
.result { justify-content: space-between; gap: 20px; background: #14223d; color: white; border-radius: 10px; padding: 18px 20px }
.result > div { min-width: 0 }
.result strong { font-size: 14px; font-weight: 600 }
#status { margin-left: 14px; color: #6ae0c3; font-size: 13px }
#address { display: block; margin-top: 7px; font: 16px/1.65 Consolas, monospace; overflow-wrap: anywhere; user-select: all }
#address b { color: #77c4ff; font-weight: 500 }
#address:empty::after { content: '转换后的链接将显示在这里'; color: #b7c5dc; font: 14px system-ui, sans-serif }
#address.error { color: #ffcf9e; font: 14px/1.65 system-ui, sans-serif }
#copy { justify-content: center; gap: 8px; padding: 10px 14px; flex: none; min-width: 114px; font-size: 14px; border-radius: 8px; background: #3064ed; color: white }
#copy:disabled { background: #314360; color: #b5c5dd; cursor: default }
#copy:enabled:hover { background: #2351cc }
code, td { font-family: Consolas, "SFMono-Regular", monospace; overflow-wrap: anywhere }
.toolbar { justify-content: space-between; margin: 36px 0 5px; gap: 14px }
h2 { gap: 10px; font-size: 21px }
#count { background: #e6edfc; border-radius: 6px; color: #2e5cbe; padding: 1px 8px; font-size: 13px; font-weight: 600 }
.filters { gap: 10px; font-size: 14px }
.filters label, select { background: white; height: 39px; padding: 0 12px; border: 1px solid #d7dfea; border-radius: 8px }
.filters label { gap: 9px; color: #657690 }
.filters input { width: 218px; border: 0; padding: 0; color: #15223a }
.help { color: #576b87; font-size: 14px; margin-bottom: 16px }
.table { background: white; border: 1px solid #dfe5ee; border-radius: 12px; overflow: hidden }
table { border-collapse: collapse; width: 100%; text-align: left; table-layout: fixed }
th, td { padding: 13px 18px; border-bottom: 1px solid #e9edf3 }
thead { background: #eff3f9; color: #52627a; font-size: 13px }
thead th:first-child { width: 18% }
thead th:nth-child(2) { width: 19% }
thead th:nth-child(3) { width: 30% }
th { font-weight: 600 }
tbody th { font-size: 14px; overflow-wrap: anywhere }
td { font-size: 14px; color: #42526b }
td code { padding: 3px 6px; background: #edf3ff; border-radius: 5px; color: #1e54be; font-size: 13px }
tbody tr:last-child > * { border: 0 }
tbody tr:hover { background: #f8faff }
#empty { padding: 38px 16px; text-align: center; color: #61718b; margin: 0 }
@media (max-width: 820px) {
  main { padding-top: 28px }
  .toolbar { align-items: stretch; flex-direction: column; margin: 26px 0 12px }
  .filters label { flex: 1; min-width: 0 }
  .filters input { width: 100%; min-width: 0 }
  .converter { padding: 18px }
  .result { gap: 12px }
  #address { font-size: 14px }
  thead { display: none }
  tbody tr { display: grid; grid-template-columns: 1fr auto; padding: 14px 16px; gap: 5px; border-bottom: 1px solid #e9edf3 }
  tbody tr:last-child { border: 0 }
  tbody th, td { padding: 0; border: 0 }
  td:nth-child(n+3) { grid-column: 1 / -1; font-size: 13px }
  td:last-child { color: #1e54be }
  td:nth-child(3)::before { content: '原始  '; color: #687893 }
  td:last-child::before { content: '加速  '; color: #687893 }
}
@media (max-width: 560px) {
  nav { gap: 14px; height: 58px }
  h1 { font-size: 28px }
  h2 { font-size: 19px }
  .intro, .help { font-size: 13px }
  .converter { padding: 15px }
  .line { flex-direction: column-reverse; align-items: stretch }
  .instance { justify-content: space-between }
  #instance { flex: 1; min-width: 0; font-size: 13px }
  .source { padding: 11px 10px; gap: 8px }
  .source svg { display: none }
  .examples { gap: 6px; margin: 12px 0 16px }
  .examples button { padding: 5px 8px }
  .result { padding: 15px; flex-direction: column; align-items: stretch }
  #copy { width: 100%; padding: 9px }
  .filters { gap: 6px }
  .filters label, select { padding: 0 7px }
  .filters input { font-size: 13px }
}
</style>
</head>
<body>
<header><nav>
  <div class="brand"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
    <path fill="#275cef" stroke="none" d="M1 4h8l8 12-8 12H1l8-12z"/>
    <path fill="#15223a" stroke="none" d="M15 11l5-7h9l-9 12 9 12h-9l-5-7 3.5-5z"/>
  </svg>Xget</div>
  <a href="${HOME_PAGE_URL}/blob/main/README.zh-Hans.md#url-转换规则"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15"/></svg>中文文档</a>
  <a href="https://github.com/tellbin/Xget">GitHub<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg></a>
</nav></header>
<main>
  <h1><span>Xget</span> URL 转换器</h1>
  <p class="intro">粘贴链接，浏览器会自动识别平台并在本地转换。</p>
  <section class="converter" aria-label="链接转换">
    <div class="line">
      <label for="original">原始 URL</label>
      <label class="instance">Xget 实例<input id="instance" type="url" value="${origin}" spellcheck="false" autocomplete="off"></label>
    </div>
    <div class="source">
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"/></svg>
      <textarea id="original" rows="1" placeholder="粘贴 GitHub、npm 等平台的链接" spellcheck="false" autocomplete="off" autocapitalize="none"></textarea>
      <button id="clear" hidden>清空</button>
    </div>
    <div class="examples" role="group" aria-label="转换示例">试一试${samples.join('')}</div>
    <div class="result">
      <div aria-live="polite">
        <strong>加速 URL</strong><span id="status"></span>
        <output id="address" for="original instance"></output>
      </div>
      <button id="copy" aria-live="polite" disabled><svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="7" width="11" height="11" rx="2"/><path d="M13 4V2H2v11h2"/></svg><span>复制链接</span></button>
    </div>
    <noscript>请启用 JavaScript 自动转换，或按下方指南手动替换。</noscript>
  </section>
  <section aria-labelledby="rules">
    <div class="toolbar">
      <h2 id="rules">URL 转换规则指南 <output id="count">${rows.length}</output></h2>
      <div class="filters">
        <select aria-label="平台分类"><option value="">全部分类</option>${Object.keys(groups)
          .map(group => `<option>${group}</option>`)
          .join('')}</select>
        <label><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          <input type="search" aria-label="搜索平台、域名或前缀" placeholder="搜索平台、域名或前缀">
        </label>
      </div>
    </div>
    <p class="help">把原始 URL 的开头替换为对应的加速地址，省略号代表保留的路径和查询参数。</p>
    <div class="table">
      <table aria-labelledby="rules">
        <thead><tr><th>平台</th><th>平台前缀</th><th>原始 URL 格式</th><th>加速 URL 格式</th></tr></thead>
        <tbody>${rows.join('')}</tbody>
      </table>
      <p id="empty" hidden>没有匹配的平台，请更换关键词或分类。</p>
    </div>
  </section>
</main>
<script nonce="${nonce}">
  const original = document.querySelector('#original');
  const instance = document.querySelector('#instance');
  const address = document.querySelector('#address');
  const status = document.querySelector('#status');
  const clear = document.querySelector('#clear');
  const copy = document.querySelector('#copy');
  const label = copy.querySelector('span');
  const search = document.querySelector('input[type=search]');
  const category = document.querySelector('select');
  // 同域名优先匹配更具体的路径，如 GitHub 下的 Homebrew 仓库。
  const rows = [...document.querySelectorAll('tbody tr')].sort((a, b) =>
    b.dataset.source.length - a.dataset.source.length
  );

  /**
   * 解析公开的 HTTP(S) 地址，拒绝将账户凭据带入转换结果。
   * @param {string} value 输入地址。
   * @returns {URL|null} 解析后的地址，无法使用时返回空值。
   */
  function parseUrl(value) {
    if (!URL.canParse(value)) return null;
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url : null;
  }

  /**
   * 显示校验错误，防止误复制上一次的结果。
   * @param {string} message 当前输入的错误提示。
   */
  function showError(message) {
    address.className = 'error';
    address.textContent = message;
  }

  let activeOrigin = instance.defaultValue;

  /** 依据速查表的原始地址和路由前缀在本地生成加速链接。 */
  function convert() {
    const value = original.value.trim();
    const site = parseUrl(instance.value.trim());
    clear.hidden = !value;
    copy.disabled = true;
    label.textContent = '复制链接';
    status.textContent = '';
    address.className = '';
    address.replaceChildren();
    const validSite = site && site.pathname === '/' && !site.search && !site.hash;
    const origin = validSite ? site.origin : instance.defaultValue;
    if (activeOrigin !== origin) {
      activeOrigin = origin;
      for (const row of rows) row.cells[3].textContent = origin + row.dataset.target + '…';
      filter();
    }
    if (!validSite) {
      return showError('请填写有效的 Xget 实例地址，只保留协议和域名。');
    }
    if (!value) return;
    const url = parseUrl(value);
    if (!url) return showError('请输入完整的 http:// 或 https:// 链接，不要包含账号或密码。');
    if (url.origin === site.origin) return showError('这是当前实例的地址，请使用原始链接。');
    // 中文指南使用 Fedora 官方下载域名，实际 Worker 通过镜像源提供相同路径。
    const source = url.host === 'dl.fedoraproject.org' && url.pathname.startsWith('/pub/fedora/linux/')
      ? '${PLATFORM_CATALOG.fedora}' + url.pathname
      : 'https://' + url.host + url.pathname;
    const row = rows.find(item => source.startsWith(item.dataset.source));
    if (!row) return showError('未找到匹配规则，请对照下方指南检查域名和路径。');
    let path = source.slice(row.dataset.source.length);
    if (!path) return showError('缺少资源路径，请粘贴具体文件、仓库或接口的链接。');
    if (row.dataset.target === '/cr/docker/' && path.startsWith('v2/library/') &&
        ['manifests', 'blobs', 'tags', 'referrers'].includes(path.split('/')[3])) {
      path = 'v2/' + path.slice('v2/library/'.length);
    }
    const base = document.createElement('b');
    base.textContent = site.origin + row.dataset.target;
    address.append(base, path + url.search + url.hash);
    status.textContent = row.cells[0].textContent + '  ·  ' + row.cells[1].textContent;
    copy.disabled = false;
  }

  original.addEventListener('input', convert);
  instance.addEventListener('input', convert);
  document.querySelectorAll('[data-url]').forEach(button => button.addEventListener('click', () => {
    original.value = button.dataset.url;
    convert();
  }));
  clear.addEventListener('click', () => {
    original.value = '';
    convert();
    original.focus();
  });
  copy.addEventListener('click', async () => {
    const link = address.textContent;
    try {
      await navigator.clipboard.writeText(link);
      if (address.textContent === link) label.textContent = '已复制';
    } catch {
      if (address.textContent !== link) return;
      window.getSelection().selectAllChildren(address);
      label.textContent = '请手动复制';
    }
  });

  /** 按分类和关键词筛选速查表，并同步结果数量与空状态。 */
  function filter() {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const row of rows) {
      row.hidden = (category.value && row.dataset.group !== category.value) ||
        !row.textContent.toLowerCase().includes(query);
      if (!row.hidden) count++;
    }
    document.querySelector('#count').textContent = count;
    document.querySelector('#empty').hidden = count !== 0;
  }
  search.addEventListener('input', filter);
  category.addEventListener('change', filter);
  convert();
</script>
</body>
</html>`;
}
