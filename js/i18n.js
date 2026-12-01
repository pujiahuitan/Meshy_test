/* 中 / EN switch.
   Chinese is the source language written in the HTML. English is applied by swapping
   text fragments (and a few attributes) from the dictionary below; originals are kept so
   switching back is exact. A MutationObserver translates text that scripts add later.
   Elements with data-en="…html…" swap their whole innerHTML instead (for mixed markup).
   [data-i18n-skip] and [data-scrub] subtrees are left to their own code. */
(() => {
  const EN = {
    // nav / global
    '展会信息': 'Event', '打印工作流': 'Workflow', '核心功能': 'Features', '在线试打': 'Try it', '现场体验': 'At the booth',
    '预约 B10 体验': 'Book a B10 slot', '预约体验': 'Book a slot',
    // hero
    '一句话就可以打印。': 'One sentence is all it takes.',
    '生成': 'Generate', '编辑': 'Edit', '拆件': 'Split', '上色': 'Color', '修复': 'Repair', '切片': 'Slice',
    // event
    '三天，一个展位，': 'Three days, one booth\u00a0—', '把你的一句话带回家。': 'take your sentence home.',
    '周五至周日 · 09:30 – 17:30（21 日 15:00 闭馆）': 'Fri – Sun · 09:30 – 17:30 (closes 15:00 on the 21st)',
    '加入日历': 'Add to calendar', '上海世博展览馆': 'Shanghai World Expo Exhibition Center',
    'Shanghai World Expo Exhibition Center · 浦东新区国展路 1099 号': '1099 Guozhan Road, Pudong, Shanghai',
    '地铁 8 号线 · 中华艺术宫站': 'Metro Line 8 · China Art Museum',
    '进入 1 号馆主入口，正对中央通道即到。': 'Enter Hall 1 through the main entrance — straight down the central aisle.',
    '主入口正对中央通道': 'Straight ahead from the main entrance',
    '步': 'steps', '从创意到打印的完整工作流': 'From idea to print, end to end',
    '色': 'colors', '贴图一键转多色打印配色': 'Textures to print colors in one click',
    '台': 'printers', '现场打印机同时开机': 'Printers running live at the booth',
    '份': 'gifts', '每日首批定制打印礼品': 'Printed gifts for the first visitors each day',
    // workflow
    '从创意到打印，': 'From idea to print', '六步完成。': 'in six steps.',
    '每一步都可以单独使用，也可以串成一条完整流水线。下面以同一只龙为例走完整条流程——左右拖动查看每一步。':
      'Use each step on its own or chain them into one pipeline. Follow one dragon through the whole flow — drag sideways to see each step.',
    'AI 生成': 'AI Generate', '一张图或一句话，生成可打印高模': 'One image or one sentence → a printable high-poly model',
    '局部编辑': 'Model Editing', '只改选中部位，其余原样保留': 'Change only the selected part, keep the rest',
    '自动拆件': 'Auto Split', '按语义拆成独立部件': 'Split into separate parts by meaning',
    '多色打印': 'Multi-color', '贴图转 4–16 色，导出 3MF': 'Texture → 4–16 colors, export 3MF',
    '检测与修复': 'Check & Repair', '破洞、非流形、薄壁自动检查': 'Auto-checks holes, non-manifold edges, thin walls',
    '导出切片': 'Export & Slice', '拖动或滑动查看': 'Drag or swipe', '打印工作流，可左右拖动': 'Print workflow — drag sideways', '上一步': 'Previous step', '下一步': 'Next step', 'STL · 3MF · OBJ，主流切片软件直接识别': 'STL · 3MF · OBJ — opens in mainstream slicers',
    // features
    '打印前最费时的四件事，': 'The four slowest steps before printing\u00a0—', '现在一键完成。': 'now one click each.',
    '编辑前': 'Before', '编辑后': 'After', '改一处，不动全身。': 'Change one part, keep the rest.',
    '✕ 以前': '✕ Before', '✓ 现在': '✓ Now',
    '模型九成都满意，只想换个头、换把武器，也得整体重新生成或找建模师返工。':
      'Happy with 90% of the model but want a new head or weapon? You had to regenerate it all or send it back to a modeler.',
    '圈出要改的部位，一句话描述，只重做选中区域；盔甲、披风、底座原样保留。':
      'Circle the part, describe the change in one sentence — only that region is rebuilt; armor, cape and base stay as they were.',
    '圈选部位': 'Select', '用套索圈出要修改的区域': 'Lasso the area to change',
    '描述修改': 'Describe', '一句话说明，可附最多 5 张参考图': 'One sentence, up to 5 reference images',
    '只重建选中区域，约 2–3 分钟': 'Only the selection is rebuilt, ~2–3 min',
    '给战士戴上一顶带一对弯角的全覆盖骑士头盔': 'Give the warrior a full knight helmet with a pair of curved horns',
    '✓ 已完成': '✓ Done',
    'Auto Split · 亲手试一试': 'Auto Split · Try it yourself', '一键拆成可分件打印的部件。': 'One click to print-ready parts.',
    '大模型、多色件、悬空结构要在建模软件里手动切割，一个模型往往要几个小时。':
      'Large models, multi-color pieces and overhangs had to be cut by hand in modeling software — often hours per model.',
    '一句话描述拆法，AI 按语义拆成独立部件，直接分件导出、排版打印。':
      'Describe the split in a sentence; AI separates the parts by meaning, ready to export, lay out and print.',
    '拖动旋转 · 点击部件': 'Drag to rotate · click a part',
    '组装': 'Assembled', '展开': 'Exploded', '排版到打印板': 'Lay out on plate',
    '语义拆件': 'Semantic', '自动拆分': 'Automatic', '开始拆件': 'Start split', '重新拆件': 'Split again',
    '全部显示': 'Show all',
    '拆件后，每个部件会出现在这里：': 'After the split, every part shows up here:',
    '点击查看、隐藏，或拖动 Explode 展开。': 'click to inspect or hide, or drag Explode to spread them out.',
    '导出 3MF（含分件）': 'Export 3MF (with parts)', '逐件 STL': 'STL per part',
    '4 色 · 导出 3MF': '4 colors · 3MF', '原始白模': 'Untextured',
    '贴图一键转成打印配色。': 'Textures to print colors in one click.',
    '彩色模型要在切片软件里一块块手动涂色，边界不整齐，颜色一多就很难处理。':
      'Colored models had to be painted region by region in the slicer — ragged edges, and painful with many colors.',
    '自动把贴图归并成 4–16 种打印色，分色边界平滑，导出即带配色的 3MF。':
      'Textures are merged into 4–16 print colors with smooth boundaries, exported as a ready-colored 3MF.',
    '本例 4 个料盒': '4 filament slots in this example',
    '颜色数可调': 'Adjustable colors', '按打印机料盒数选择，最常用 4 色': "match your printer's filament slots — 4 is most common",
    '边界平滑': 'Smooth edges', '减少碎色与杂点': 'fewer specks and stray colors',
    '直接切片': 'Slice directly', '主流多色切片软件直接识别': 'mainstream multi-color slicers read it as is',
    '破洞 / 水密': 'Holes / watertight', '检查模型是否封闭': 'checks the mesh is closed',
    '非流形边': 'Non-manifold edges', '检查拓扑是否可切片': 'checks the topology is sliceable',
    '薄壁': 'Thin walls', '过薄结构自动识别并加厚': 'detects and thickens walls that are too thin',
    '悬空与碎块': 'Floating parts', '识别漂浮的小碎片': 'finds small detached fragments',
    '打印前把问题先解决。': 'Fix problems before you print.',
    '生成后自动检测；如未通过，一键修复即可，无需导入其他软件，修复后直接导出切片。':
      'Checked automatically after generation; if anything fails, one click repairs it — no other software needed, then export to slice.',
    '一键修复': 'One-click repair', '破洞、非流形一键修好，薄壁自动加厚': 'holes and non-manifold edges fixed, thin walls thickened',
    '与切片软件对齐': 'Aligned with slicers',
    '检测标准参考主流切片软件，减少「Meshy 里通过、切片却报错」': 'checks follow mainstream slicers, so "passed in Meshy, failed in the slicer" happens far less',
    // demo
    '先在这里打一件，': 'Print one here first,', '再来 B10 拿实物。': 'then pick it up at B10.',
    '输入一句话，看 Meshy 如何生成、检测、切片，再把它从线框“打印”成实体。拖动可以旋转，滑块可以逐层回放。':
      'Type a sentence and watch Meshy generate, check and slice it, then "print" it from wireframe to solid. Drag to rotate; use the slider to replay layer by layer.',
    // on-site
    '在展位，你可以——': 'At the booth, you can\u00a0—', '三月，上海，': 'March, Shanghai —', 'B10 见。': 'see you at B10.',
    '说一句话，带走一件打印品': 'Say a sentence, take home a print',
    '在体验台输入一句话或上传一张图，Meshy 生成、检测、切片一气呵成，12 台打印机排队开打。约 25 分钟后凭号码领取。':
      'Type a sentence or upload an image at the station — Meshy generates, checks and slices it, and 12 printers take turns. Collect it with your number in about 25 minutes.',
    '编辑与拆件工作台': 'Edit & split station',
    '亲手试 Edit Mode：套索圈选、一句话换头换武器；再一键拆件，看部件如何排进打印板。':
      'Try Edit Mode: lasso a region and swap a head or weapon in one sentence, then split it and watch the parts fill the plate.',
    '多色打印实物墙': 'Multi-color print wall',
    '4 色到 16 色的真实打印件并排展示，对比贴图、3MF 配色与最终成品。':
      'Real 4- to 16-color prints side by side — compare the texture, the 3MF colors and the finished piece.',
    '带走一件现场打印品': 'Take a print home',
    '每日前 200 位完成体验的观众，免费带走一件 B10 现场打印的作品。':
      'The first 200 visitors each day who try it take home a piece printed live at B10 — free.',
    // schedule (rendered by script)
    '同一只龙，现场走完生成 → 编辑 → 拆件 → 上色 → 修复 → 切片': 'One dragon, live: generate → edit → split → color → repair → slice',
    '观众点名，现场换头、换武器、换场景': 'You call it — head, weapon and scene swaps on stage',
    '带上打印失败的 STL，现场检测并一键修复': 'Bring an STL that failed to print — checked and repaired live',
    '手办 / 战棋如何按语义拆件、分件打印上色': 'Splitting figures and minis by meaning, printing and coloring per part',
    '贴图转 4–16 色，切片软件直接识别': 'Textures to 4–16 colors that slicers read directly',
    '把一个手办拆件、排版、分件打印': 'Split, lay out and print a figure part by part',
    '批量拆件 + 多色 3MF，在打印农场里怎么跑': 'Batch splitting + multi-color 3MF on a print farm',
    '薄壁、悬空、非流形：打印失败的常见原因与修复': 'Thin walls, overhangs, non-manifold: why prints fail and how to fix them',
    '三天最受欢迎的观众作品揭晓': "The three days' favourite visitor prints, revealed",
    // booking
    '预约体验时段，免排队直接上机。到展位出示你的 Booth Pass 即可。': 'Book a slot and skip the queue. Just show your Booth Pass at the booth.',
    '选时段并写下你想打印的一句话': 'Pick a slot and write the sentence you want printed',
    '获得专属 Booth Pass': 'Get your Booth Pass', '3 月来 B10，取走你的打印品': 'Come to B10 in March and pick up your print',
    '生成我的 Booth Pass': 'Create my Booth Pass', '演示页面，信息仅保存在本页，不会上传。': 'Demo page — your details stay on this page and are never sent.',
    '重新填写': 'Start over',
    // footer
    '让每个想法都能打印出来。': 'Every idea, printable.', '视觉规范 →': 'Visual guidelines →', '回到顶部 ↑': 'Back to top ↑',
    // attributes
    '去试一试': 'Try it', '3D 打印机正在把线框椅子打印成实体': 'A 3D printer turning a wireframe chair into a solid print',
    '展馆平面图，Meshy 位于 B10': 'Hall floor plan — Meshy is at B10',
    'AI 生成的鹿角龙白模': 'AI-generated antlered dragon, untextured', '局部编辑：选中鹿角区域，改为宝石晶簇': 'Model Editing: antlers selected and replaced with crystals',
    '龙按部件拆分': 'Dragon split into parts', '多色打印的龙': 'Multi-color dragon', '检测通过的白模龙': 'Untextured dragon that passed the check',
    '多色龙的切片预览': 'Slice preview of the multi-color dragon', '核心功能导航': 'Features navigation',
    '编辑前：束发战士': 'Before: warrior with tied-back hair', '编辑后：戴弯角全盔的骑士': 'After: knight in a full horned helmet',
    '拖动对比编辑前后': 'Drag to compare before and after', '可交互的拆件模型：拖动旋转，点击部件选中': 'Interactive split model: drag to rotate, click a part to select it',
    '展开程度': 'Explode amount', '4 色配色结果': '4-color result', '检测通过的战士白模': 'Untextured warrior that passed the check',
    '3D 打印模拟': '3D print simulation', '打印进度': 'Print progress', '生成并打印': 'Generate and print', '你的名字': 'Your name', '入场码': 'Entry code',
    // core features stage (E)
    '说一句话，带走一件打印品': 'Say a sentence, take home a print', '体验台输入一句话或一张图，约 25 分钟凭号码取件。': 'Type a sentence or upload an image at the station; collect your print in about 25 minutes.',
    '亲手试编辑与拆件': 'Try editing and splitting', '套索圈选换部件，一键拆件，看部件排进打印板。': 'Lasso a part to swap it, split in one click, and watch the parts fill the plate.',
    '看多色打印实物': 'See real multi-color prints', '4 到 16 色真实打印件并排展示。': '4- to 16-color prints side by side.',
    '“把鹿角换成宝石晶簇”': '“Swap the antlers for crystals”', '水密 ✓': 'Watertight ✓', '非流形 ✓': 'Manifold ✓', '薄壁 ✓': 'Wall thickness ✓',
    '有问题？': 'Questions?', '展前就聊起来。': "Let's talk before the show.",
    '预约 B10 体验时段': 'Book a slot at B10', '免排队上机，带走一件打印品 →': 'Skip the queue, take home a print →',
    '商务 / 渠道合作': 'Partnerships', '打印机厂商、打印服务平台、经销商': 'Printer makers, print services, resellers',
    '开发者 / API': 'Developers / API', '把生成、拆件、上色接进你的产品 ↗': 'Bring generate, split and color into your product ↗',
    '本页': 'On this page', '预约体验': 'Book a slot', '官网 ↗': 'meshy.ai ↗', '社区作品 ↗': 'Community ↗', 'API 文档 ↗': 'API docs ↗',
    '隐私政策': 'Privacy', '使用条款': 'Terms', '视觉规范': 'Brand guide',
    '同一只龙，从一句话走到可以切片的打印文件。向下滚动，看每一步做了什么。': 'One dragon, from a sentence to a slice-ready file. Scroll to see what each step does.',
    '一句话，生成可打印高模。': 'One sentence, a printable model.',
    '输入一句话或上传一张图，Meshy 生成细节完整、可以直接打印的高模。': 'Type a sentence or upload an image — Meshy generates a detailed, print-ready high-poly model.',
    '文本 / 图像生成 3D': 'Text / image to 3D', '约 60 秒出第一版': 'First version in ~60 s', '可直接导出': 'Ready to export',
    '局部编辑：选中鹿角，改为宝石晶簇': 'Model Editing: antlers selected, replaced with crystals',
    '自动检查破洞、非流形、薄壁和悬空碎块；未通过时一键修复，再进入拆件和上色。': 'Holes, non-manifold edges, thin walls and floating bits are checked automatically; one click repairs them before splitting and coloring.',
    '分件、配色，直接开打。': 'Parts and colors, ready to print.',
    '导出 STL / 3MF / OBJ，带分件和配色信息，主流切片软件打开即可打印。': 'Export STL / 3MF / OBJ with parts and colors — mainstream slicers open it ready to print.',
    'STL · 3MF · OBJ': 'STL · 3MF · OBJ', '保留分件与配色': 'Keeps parts and colors', '主流切片软件直接识别': 'Opens in mainstream slicers',
    '在线体验': 'Try online', '先在线上试一试，': 'Try it online first,',
    '两个小工具：一句话生成并“打印”一件模型；或者把一个真实的 Meshy 模型亲手拆成可打印的部件。': 'Two small tools: generate and "print" a model from one sentence, or split a real Meshy model into printable parts yourself.',
    '一句话，打印一件': 'One sentence, one print', '亲手拆一个模型': 'Split a model yourself',
    '原始模型': 'Original', '检测修复': 'Check & Repair',
    '同一只龙，走完四步。': 'One dragon, four steps.',
    '拖动下方滑块，或点击步骤，看同一个模型如何一步步变成可以打印的成品。': 'Drag the slider or tap a step to watch one model become a print-ready piece.',
    '圈出要改的部位，一句话描述，只重做选中区域；姿态、鳞片、底座原样保留。': 'Circle the part and describe the change — only that region is rebuilt; pose, scales and base stay as they were.',
    '套索圈选部位': 'Lasso the region', '一句话描述修改': 'Describe it in one sentence', '约 2–3 分钟完成': 'Done in ~2–3 min',
    '一句话描述拆法，AI 按语义拆成头、身体、翅膀、底座，直接分件导出、排版打印。': 'Describe the split; AI separates head, body, wings and base by meaning, ready to export and print part by part.',
    '语义拆件，不过碎': 'Semantic, never too fragmented', '3MF 分件 / 逐件 STL': '3MF with parts / STL per part', '每种颜色一个部件': 'One part per color',
    '颜色数按料盒可调': 'Colors match your filament slots', '边界平滑、少杂点': 'Smooth edges, fewer specks', '切片软件直接识别': 'Read directly by slicers',
    '自动检查破洞、非流形、薄壁和悬空碎块；未通过时一键修复，修完直接切片。': 'Holes, non-manifold edges, thin walls and floating bits are checked automatically; one click repairs them, then slice.',
    '破洞 / 水密 ✓': 'Watertight ✓', '非流形边 ✓': 'Non-manifold edges ✓', '薄壁加厚 ✓': 'Thin walls thickened ✓',
    '拖动查看模型的每个阶段': 'Drag to see each stage of the model',
    '局部编辑：鹿角改为宝石晶簇': 'Model Editing: antlers replaced with crystals',
    '生成：AI 生成的战士白模': 'Generate: AI-generated warrior', '局部编辑：摘掉角盔后的束发战士': 'Model Editing: warrior after the helmet edit',
    '自动拆件：战士按部件拆分': 'Auto Split: warrior split into parts', '多色打印：战士 4 色配色': 'Multi-color: warrior in 4 colors',
    '检测与修复：检测通过的战士白模': 'Check & Repair: warrior that passed', '导出切片：战士逐层切片预览': 'Export & Slice: layer preview',
  };
  const RX = [
    [/^(\d+) 个部件$/, '$1 parts'],
    [/^已生成 warrior_split\.3mf · (\d+) 个部件 · 含分件信息（演示）$/, 'Created warrior_split.3mf · $1 parts · with part info (demo)'],
    [/^已生成 (\d+) 个 STL 文件，可逐件打印（演示）$/, 'Created $1 STL files, one per part (demo)'],
    [/^显示 \/ 隐藏 (.+)$/, 'Show / hide $1'],
  ];
  const ATTRS = ['placeholder', 'aria-label', 'alt', 'title'];
  const HAN = /[一-鿿]/;
  const META = {
    zh: { title: 'Meshy at TCT 2027 · Booth B10', desc: document.querySelector('meta[name=description]')?.content || '' },
    en: { title: 'Meshy at TCT 2027 · Booth B10', desc: 'One sentence in. Print out. Mar 19–21, 2027, Shanghai World Expo Exhibition Center, Booth B10 — try Meshy\'s 3D printing workflow: generate, edit, split, color, repair.' },
  };

  const lookup = core => {
    const k = core.replace(/\s+/g, ' ').trim();
    if (k in EN) return EN[k];
    for (const [re, out] of RX) if (re.test(k)) return k.replace(re, out);
    return null;
  };
  const skipEl = el => !el || el.closest('script, style, [data-i18n-skip], [data-scrub], [data-en]');

  let lang = 'zh';
  try { lang = localStorage.getItem('meshy-lang') === 'en' ? 'en' : 'zh'; } catch (e) {}
  const zhText = new WeakMap();   // text node -> original Chinese
  const zhAttr = new WeakMap();   // element -> { attr: original }
  let writing = false;
  const wrote = new WeakMap();    // node -> value we set (observer ignores our own edits)

  function translateText(node) {
    if (skipEl(node.parentElement)) return;
    const v = node.nodeValue;
    if (lang === 'en') {
      if (!HAN.test(v)) return;
      const m = v.match(/^(\s*)([\s\S]*?)(\s*)$/), out = lookup(m[2]);
      if (out == null) return;
      zhText.set(node, v); writing = true; node.nodeValue = m[1] + out + m[3]; wrote.set(node, node.nodeValue); writing = false;
    } else if (zhText.has(node)) {
      writing = true; node.nodeValue = zhText.get(node); wrote.set(node, node.nodeValue); writing = false; zhText.delete(node);
    }
  }
  function translateAttrs(el) {
    if (skipEl(el) && !el.matches('[data-en]')) return;
    ATTRS.forEach(a => {
      if (!el.hasAttribute(a)) return;
      const store = zhAttr.get(el) || {};
      if (lang === 'en') {
        const v = el.getAttribute(a); if (!HAN.test(v)) return;
        const out = lookup(v); if (out == null) return;
        store[a] = v; zhAttr.set(el, store); writing = true; el.setAttribute(a, out); writing = false;
      } else if (store[a] != null) { writing = true; el.setAttribute(a, store[a]); writing = false; delete store[a]; }
    });
  }
  function swapHtml(el) {
    if (el.closest('[data-scrub]')) return;
    if (el.dataset.zh == null) el.dataset.zh = el.innerHTML;
    writing = true; el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.zh; writing = false;
  }
  function apply(root) {
    if (root.nodeType === 3) return translateText(root);
    if (root.nodeType !== 1) return;
    if (root.matches('[data-en]')) swapHtml(root);
    root.querySelectorAll('[data-en]').forEach(swapHtml);
    translateAttrs(root); root.querySelectorAll('*').forEach(translateAttrs);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; const list = []; while ((n = w.nextNode())) list.push(n);
    list.forEach(translateText);
  }

  function setLang(next, persist = true) {
    lang = next;
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.title = META[lang].title;
    const md = document.querySelector('meta[name=description]'); if (md) md.content = META[lang].desc;
    if (persist) { try { localStorage.setItem('meshy-lang', lang); } catch (e) {} }
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    apply(document.body);
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
  }
  window.i18n = { get lang() { return lang; }, t: (zh) => (lang === 'en' ? (lookup(zh) ?? zh) : zh), set: setLang };

  // keep script-added text in the chosen language
  new MutationObserver(muts => {
    if (writing) return;
    muts.forEach(m => {
      if (m.type === 'characterData') {
        if (wrote.get(m.target) === m.target.nodeValue) return;   // our own edit
        if (!HAN.test(m.target.nodeValue)) zhText.delete(m.target);
        else if (lang === 'en') translateText(m.target);
      } else if (m.type === 'childList' && lang === 'en') m.addedNodes.forEach(apply);
      else if (m.type === 'attributes' && lang === 'en' && HAN.test(m.target.getAttribute(m.attributeName) || '')) translateAttrs(m.target);
    });
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  // html lang is set right away so other scripts build in the right language
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  const init = () => {
    document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => { if (b.dataset.lang !== lang) setLang(b.dataset.lang); }));
    if (lang === 'en') setLang('en', false);
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
