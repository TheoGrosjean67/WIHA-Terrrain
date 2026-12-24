/* WIHA Terrain – remplit le modèle Word (tableau 5.2 « Itinéraire détaillé »
   et tableau 6.1 « récapitulatif ») à partir des étapes saisies sur le terrain.
   Fonctionne dans le navigateur (window.WihaDocGen) et sous Node (module.exports). */
(function (root) {
  'use strict';

  // Criticité : clé -> couleur du modèle (légende) et couleur du texte dans le tableau 6.1
  const LEVELS = {
    facile:   { fill: '2E9E6B', ink61: 'FFFFFF', idx: 0 },
    moderee:  { fill: 'F5C842', ink61: '3B2F00', idx: 1 },
    compliquee: { fill: 'F28C38', ink61: '2B1600', idx: 2 },
    tres:     { fill: 'D64545', ink61: 'FFFFFF', idx: 3 },
  };

  const LANG = {
    FR: { sim: 'Simulation de giration 2D', simPh: '[ Simulation de giration 2D – image à insérer ]',
          name: ['[NOM DU PROJET]', '[Nom du projet]'], client: ['[Nom du client]', '[Client]'],
          remove: 'Enlever', install: 'Poser', levels: ['Facile', 'Modérée', 'Compliquée', 'Très compliquée'] },
    EN: { sim: '2D swept path simulation', simPh: '[ 2D swept path simulation – insert image ]',
          name: ['[PROJECT NAME]', '[Project name]'], client: ['[Client name]', '[Client]'],
          remove: 'Remove', install: 'Install', levels: ['Easy', 'Moderate', 'Complex', 'Very complex'] },
    DE: { sim: '2D-Schleppkurvensimulation', simPh: '[ 2D-Schleppkurvensimulation – Bild einfügen ]',
          name: ['[PROJEKTNAME]', '[Projektname]'], client: ['[Kundenname]', '[Kunde]'],
          remove: 'Entfernen', install: 'Installieren', levels: ['Einfach', 'Mäßig', 'Komplex', 'Sehr komplex'] },
  };

  const EMU_IN = 914400;
  const PHOTO_MAX_W = 4.33;               // pouces : largeur utile de la colonne photo
  const PHOTO_MAX_H = { 1: 3.25, 2: 3.25, 3: 3.2 }; // ~11 × 8 cm : 3 photos remplissent une page (petite marge de sécurité)

  // ---------- utilitaires XML ----------
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&amp;/g, '&');
  const stripIds = (x) => x.replace(/\s(?:w14:paraId|w14:textId)="[^"]*"/g, '');
  const textOf = (x) => unesc(x.replace(/<[^>]+>/g, ''));

  function findBlocks(xml, tag) {
    // éléments non imbriqués <w:tbl>, <w:tr>, <w:tc>, <w:p>
    const re = new RegExp('<' + tag + '(?:\\s[^>]*)?>[\\s\\S]*?</' + tag + '>|<' + tag + '\\s*/>', 'g');
    const out = []; let m;
    while ((m = re.exec(xml))) out.push({ start: m.index, end: m.index + m[0].length, xml: m[0] });
    return out;
  }
  const rowsOf = (tbl) => findBlocks(tbl, 'w:tr');
  const cellsOf = (row) => findBlocks(row, 'w:tc');
  const parasOf = (cell) => findBlocks(cell, 'w:p');

  // remplacement qui tient compte du texte coupé entre plusieurs <w:t>
  const T_RE = /(<w:t(?:\s[^>]*)?>)([^<]*)(<\/w:t>)/g;
  function replaceInParagraph(p, oldS, newS) {
    const nodes = [...p.matchAll(T_RE)];
    if (!nodes.length) return p;
    const texts = nodes.map((m) => unesc(m[2]));
    const full = texts.join('');
    if (!full.includes(oldS)) return p;
    const owner = [], offs = []; let acc = 0;
    texts.forEach((t, i) => { offs.push(acc); acc += t.length; for (let k = 0; k < t.length; k++) owner.push(i); });
    const chars = texts.map((t) => [...t].length === t.length ? t.split('') : Array.from(t));
    const starts = []; let pos = full.indexOf(oldS);
    while (pos >= 0) { starts.push(pos); pos = full.indexOf(oldS, pos + oldS.length); }
    for (const s of starts.reverse()) {
      for (let k = s; k < s + oldS.length; k++) chars[owner[k]][k - offs[owner[k]]] = '';
      chars[owner[s]][s - offs[owner[s]]] = newS;
    }
    let out = '', last = 0;
    nodes.forEach((m, i) => {
      const t = chars[i].join('');
      let open = m[1];
      if (t !== t.trim() && !open.includes('xml:space')) open = open.slice(0, -1) + ' xml:space="preserve">';
      out += p.slice(last, m.index) + open + esc(t) + m[3];
      last = m.index + m[0].length;
    });
    return out + p.slice(last);
  }
  function replaceAll(xml, pairs) {
    return xml.split('</w:p>').map((part) => {
      for (const [a, b] of pairs) if (b) part = replaceInParagraph(part, a, b);
      return part;
    }).join('</w:p>');
  }

  // ---------- construction des lignes ----------
  const RUN_TXT = '<w:rPr><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr>';

  function numOf(s, k) { const v = s.num == null ? '' : String(s.num).trim(); return v || String(k + 1); }

  function linesOf(s) { return String(s || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean); }

  function fmtCoord(v) { return (Math.round(v * 1e5) / 1e5).toFixed(5); }

  function drawingXml(rid, docPrId, cx, cy) {
    return '<w:r><w:rPr><w:noProof/></w:rPr><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">' +
      '<wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:effectExtent l="0" t="0" r="0" b="0"/>' +
      '<wp:docPr id="' + docPrId + '" name="Photo ' + docPrId + '"/>' +
      '<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>' +
      '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="photo' + docPrId + '.jpeg"/><pic:cNvPicPr><a:picLocks noChangeAspect="1"/></pic:cNvPicPr></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed="' + rid + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>' +
      '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
  }

  function photoSize(w, h, n) {
    const maxW = PHOTO_MAX_W, maxH = PHOTO_MAX_H[n] || 3.05;
    let wi = maxW, hi = maxW * h / w;
    if (hi > maxH) { hi = maxH; wi = maxH * w / h; }
    return [Math.round(wi * EMU_IN), Math.round(hi * EMU_IN)];
  }

  /**
   * project = { name, client, template: 'FR_general' ... }
   * tables  = [{ title, steps: [{ num, level, comment, remove, install, lat, lng, photos: [{ bytes, w, h }] }] }]
   *           le 1er tableau remplace le 5.2 du modèle, les suivants deviennent 5.3, 5.4… (numérotation Word automatique)
   * steps   = ancienne forme (un seul tableau, titre du modèle conservé)
   * templateBytes = ArrayBuffer/Uint8Array du .docx modèle ; JSZip = constructeur JSZip
   * Retourne un Blob (navigateur) ou un Buffer/Uint8Array (Node).
   */
  async function generate({ project, tables, steps, templateBytes, JSZip, outputType }) {
    if (!tables) tables = [{ title: null, steps: steps || [] }];
    // un tableau sans étape n'apparaît pas dans le rapport (sauf s'il est le seul)
    if (tables.some((t) => (t.steps || []).length)) tables = tables.filter((t) => (t.steps || []).length);
    const lang = LANG[(project.template || 'FR').slice(0, 2)] || LANG.FR;
    const zip = await JSZip.loadAsync(templateBytes);
    let doc = await zip.file('word/document.xml').async('string');
    let rels = await zip.file('word/_rels/document.xml.rels').async('string');
    let ctypes = await zip.file('[Content_Types].xml').async('string');

    // ----- repérer les tableaux -----
    const tbls = findBlocks(doc, 'w:tbl');
    const i52 = tbls.findIndex((t) => t.xml.includes('<w:drawing') && t.xml.includes('w:tblHeader') &&
      (t.xml.match(/<w:gridCol /g) || []).length === 3);
    if (i52 < 0) throw new Error('Tableau 5.2 introuvable dans le modèle');
    const i61 = tbls.findIndex((t, i) => i > i52 && (t.xml.match(/<w:gridCol /g) || []).length === 5);

    let relN = 0, docPr = 9000;
    const newRel = (type, target, external) => {
      const id = 'rIdWT' + (++relN);
      rels = rels.replace('</Relationships>', '<Relationship Id="' + id + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/' +
        type + '" Target="' + esc(target) + '"' + (external ? ' TargetMode="External"' : '') + '/></Relationships>');
      return id;
    };
    if (!/Extension="jpeg"/i.test(ctypes))
      ctypes = ctypes.replace('<Types ', '<Types ').replace(/(<Types[^>]*>)/, '$1<Default Extension="jpeg" ContentType="image/jpeg"/>');

    // ----- tableau 5.2 -----
    const t52 = tbls[i52].xml;
    const r52 = rowsOf(t52);
    const head52 = t52.slice(0, r52[0].start);
    const hdrRow = r52[0].xml.replace(/<w:pPr>/g, '<w:pPr><w:keepNext/>').replace(/<w:p(\s[^>]*)?>(?!<w:pPr>)/g, '<w:p$1><w:pPr><w:keepNext/></w:pPr>');
    const tplRow = r52[1].xml;
    const tail52 = t52.slice(r52[r52.length - 1].end);
    const c = cellsOf(tplRow);
    const rowOpen = tplRow.slice(0, c[0].start);
    const cNum = c[0].xml, cTxt = c[1].xml, cPic = c[2].xml;
    const P = parasOf(cTxt);
    // ordre du modèle : 0 commentaire, 1 vide, 2 libellé « enlever », 3 puce, 4 libellé « poser », 5 puce, 6 vide, 7 coordonnées
    const pComment = P[0].xml, pSpacer = P[1].xml, pLabRemove = P[2].xml, pBullet = P[3].xml,
          pLabInstall = P[4].xml, pCoord = P[P.length - 1].xml;
    const txtTcPr = cTxt.slice(0, P[0].start);
    const picPs = parasOf(cPic);
    const picTcPr = cPic.slice(0, picPs[0].start);
    const pPrOf = (p) => (p.match(/<w:pPr>[\s\S]*?<\/w:pPr>/) || [''])[0];
    const pOpen = (p) => p.match(/^<w:p(?:\s[^>]*)?>/)[0];
    const commentRPr = (pComment.match(/<w:r>\s*(<w:rPr>[\s\S]*?<\/w:rPr>)/) || [, ''])[1];
    const coordLabelRun = (pCoord.match(/<w:r>[\s\S]*<\/w:r>/) || [''])[0];
    const bulletPPr = pPrOf(pBullet);
    const dashP = (pp) => pOpen(pp) + pPrOf(pp).replace(/<w:numPr>[\s\S]*?<\/w:numPr>/, '').replace(/<w:pStyle [^>]*\/>/, '') +
      '<w:r><w:rPr><w:color w:val="6B7C93"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr><w:t>—</w:t></w:r></w:p>';

    const media = [];
    const gridW = [...t52.slice(0, r52[0].start).matchAll(/<w:gridCol w:w="(\d+)"\/>/g)].map((m) => +m[1]);
    const W_SIM = (gridW[1] || 3828) + (gridW[2] || 6662);
    // étape « Simulation de giration 2D » : titre fixe + grand cadre en pointillés (comme les emplacements
    // des cartes) sur la largeur des colonnes texte et photos ; l'image est collée ensuite dans Word
    const simRow = (num) => {
      const inner = W_SIM - 280;
      const box = '<w:tbl><w:tblPr><w:tblW w:w="' + inner + '" w:type="dxa"/><w:jc w:val="center"/><w:tblLayout w:type="fixed"/>' +
        '<w:tblCellMar><w:left w:w="10" w:type="dxa"/><w:right w:w="10" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0000" w:firstRow="0" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="0" w:noVBand="0"/></w:tblPr>' +
        '<w:tblGrid><w:gridCol w:w="' + inner + '"/></w:tblGrid><w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="7900"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="' + inner + '" w:type="dxa"/>' +
        '<w:tcBorders><w:top w:val="dashed" w:sz="6" w:space="0" w:color="9FB3C8"/><w:left w:val="dashed" w:sz="6" w:space="0" w:color="9FB3C8"/><w:bottom w:val="dashed" w:sz="6" w:space="0" w:color="9FB3C8"/><w:right w:val="dashed" w:sz="6" w:space="0" w:color="9FB3C8"/></w:tcBorders>' +
        '<w:shd w:val="clear" w:color="auto" w:fill="F4F7FA"/><w:tcMar><w:top w:w="90" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tcMar><w:vAlign w:val="center"/></w:tcPr>' +
        '<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:i/><w:iCs/><w:color w:val="6B7C93"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr><w:t xml:space="preserve">' + esc(lang.simPh) + '</w:t></w:r></w:p></w:tc></w:tr></w:tbl>';
      const cell = '<w:tc><w:tcPr><w:tcW w:w="' + W_SIM + '" w:type="dxa"/><w:gridSpan w:val="2"/>' +
        '<w:tcBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="D9E0E7"/><w:left w:val="none" w:sz="0" w:space="0" w:color="FFFFFF"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="D9E0E7"/><w:right w:val="single" w:sz="4" w:space="0" w:color="D9E0E7"/></w:tcBorders>' +
        '<w:tcMar><w:top w:w="140" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tcMar></w:tcPr>' +
        pOpen(pComment) + pPrOf(pComment) + '<w:r>' + commentRPr + '<w:t xml:space="preserve">' + esc(lang.sim) + '</w:t></w:r></w:p>' +
        box + '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr></w:pPr></w:p></w:tc>';
      return stripIds(rowOpen + num + cell + '</w:tr>');
    };
    const rows52For = (steps) => steps.map((s, k) => {
      const n = numOf(s, k);
      const lv = LEVELS[s.level] || LEVELS.facile;
      // cellule numéro : couleur de criticité, numéro libre (taille réduite s'il est long)
      const sz = n.length <= 2 ? null : n.length === 3 ? 26 : n.length === 4 ? 22 : 18;
      let num = cNum.replace(/2E9E6B/g, lv.fill).replace(/<w:t>[^<]*<\/w:t>/, '<w:t>' + esc(n) + '</w:t>');
      if (sz) num = num.replace(/<w:sz w:val="32"\/><w:szCs w:val="32"\/>/, '<w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/>');
      if (s.type === 'sim') return simRow(num);
      // cellule texte
      let txt = txtTcPr;
      const cl = linesOf(s.comment);
      txt += pOpen(pComment) + pPrOf(pComment) + '<w:r>' + commentRPr +
        (cl.length ? cl.map((l, i) => (i ? '<w:br/>' : '') + '<w:t xml:space="preserve">' + esc(l) + '</w:t>').join('') : '<w:t></w:t>') + '</w:r></w:p>';
      txt += pSpacer + pLabRemove;
      const rm = linesOf(s.remove), ins = linesOf(s.install);
      txt += rm.length ? rm.map((l) => pOpen(pBullet) + bulletPPr + '<w:r>' + RUN_TXT + '<w:t xml:space="preserve">' + esc(l) + '</w:t></w:r></w:p>').join('') : dashP(pBullet);
      txt += pLabInstall;
      txt += ins.length ? ins.map((l) => pOpen(pBullet) + bulletPPr + '<w:r>' + RUN_TXT + '<w:t xml:space="preserve">' + esc(l) + '</w:t></w:r></w:p>').join('') : dashP(pBullet);
      txt += pSpacer;
      let coord = '';
      if (isFinite(s.lat) && isFinite(s.lng) && s.lat !== null && s.lng !== null) {
        const v = fmtCoord(s.lat) + ', ' + fmtCoord(s.lng);
        const rid = newRel('hyperlink', 'https://www.google.com/maps?q=' + fmtCoord(s.lat) + ',' + fmtCoord(s.lng), true);
        coord = '<w:r><w:rPr><w:sz w:val="17"/><w:szCs w:val="17"/></w:rPr><w:t xml:space="preserve"> </w:t></w:r>' +
          '<w:hyperlink r:id="' + rid + '"><w:r><w:rPr><w:color w:val="0E7C74"/><w:sz w:val="17"/><w:szCs w:val="17"/><w:u w:val="single"/></w:rPr><w:t>' + v + '</w:t></w:r></w:hyperlink>';
      }
      txt += pOpen(pCoord) + pPrOf(pCoord) + coordLabelRun + coord + '</w:p></w:tc>';
      // cellule photos (1 à 3, l'une sous l'autre)
      const photos = (s.photos || []).slice(0, 3);
      let pic = picTcPr;
      if (!photos.length) pic += '<w:p><w:pPr><w:jc w:val="center"/></w:pPr></w:p>';
      photos.forEach((ph, i) => {
        const name = 'wt_photo_' + (media.length + 1) + '.jpeg';
        media.push({ name, bytes: ph.bytes });
        const rid = newRel('image', 'media/' + name);
        const [cx, cy] = photoSize(ph.w, ph.h, photos.length);
        pic += '<w:p><w:pPr><w:spacing w:before="0" w:after="' + (i < photos.length - 1 ? 60 : 0) + '" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>' +
          drawingXml(rid, ++docPr, cx, cy) + '</w:p>';
      });
      pic += '</w:tc>';
      return stripIds(rowOpen + num + txt + pic + '</w:tr>');
    }).join('');

    // titre 5.2 (paragraphe « Titre 2 » numéroté juste avant le tableau) et paragraphe d'espacement
    const before = doc.slice(0, tbls[i52].start);
    const heads = [...before.matchAll(/<w:p(?:\s[^>]*)?>(?:(?!<\/w:p>)[\s\S])*?<w:pStyle w:val="(?:Titre2|Heading2)"\/>[\s\S]*?<\/w:p>/g)];
    const hm = heads[heads.length - 1];
    let regionStart = tbls[i52].start, headXml = '', spacer = '';
    if (hm && tbls[i52].start - (hm.index + hm[0].length) < 600) {
      regionStart = hm.index;
      headXml = hm[0];
      spacer = before.slice(hm.index + hm[0].length);
      // garder le titre avec son tableau (le paragraphe d'espacement suit le titre et précède le tableau)
      spacer = spacer.replace(/<w:pPr>(?![\s\S]*?<w:keepNext\/>[\s\S]*?<\/w:pPr>)/, '<w:pPr><w:keepNext/>').replace(/<w:p(\s[^>]*)?\/>/, '<w:p$1><w:pPr><w:keepNext/></w:pPr></w:p>');
    }
    const setTitle = (p, title, keepBookmarks) => {
      if (title == null || title === '') return p;
      let q = keepBookmarks ? p : p.replace(/<w:bookmark(?:Start|End)[^>]*\/>/g, '');
      const rPr = (q.match(/<w:r(?:\s[^>]*)?>\s*(<w:rPr>[\s\S]*?<\/w:rPr>)/) || [, ''])[1];
      q = q.replace(/<w:r(?:\s[^>]*)?>[\s\S]*?<\/w:r>/g, '');
      const run = '<w:r>' + rPr + '<w:t xml:space="preserve">' + esc(title) + '</w:t></w:r>';
      const at = q.lastIndexOf('<w:bookmarkEnd');
      return at >= 0 ? q.slice(0, at) + run + q.slice(at) : q.replace('</w:p>', run + '</w:p>');
    };
    let new52 = '';
    tables.forEach((t, ti) => {
      const tableXml = head52 + hdrRow + rows52For(t.steps || []) + tail52;
      if (ti === 0) new52 += (headXml ? setTitle(headXml, t.title, true) : '') + spacer + tableXml;
      else new52 += (headXml ? stripIds(setTitle(headXml, t.title || '', false)) : '') + stripIds(spacer) + tableXml;
    });

    // ----- tableau 6.1 -----
    let new61 = null;
    if (i61 >= 0) {
      const t61 = tbls[i61].xml;
      const r61 = rowsOf(t61);
      const head61 = t61.slice(0, r61[0].start);
      const tail61 = t61.slice(r61[r61.length - 1].end);
      const data = r61.slice(1).filter((r) => cellsOf(r.xml).length === 5);
      const tplA = data[0].xml, tplB = (data[1] || data[0]).xml;
      const rows61For = (steps) => steps.filter((s) => s.type !== 'sim').map((s, k) => {
        const tpl = k % 2 === 0 ? tplA : tplB;
        const cc = cellsOf(tpl);
        const lv = LEVELS[s.level] || LEVELS.facile;
        const rm = linesOf(s.remove), ins = linesOf(s.install);
        const parts = [];
        if (rm.length) parts.push(lang.remove + (lang === LANG.FR ? ' : ' : ': ') + rm.join(' / '));
        if (ins.length) parts.push(lang.install + (lang === LANG.FR ? ' : ' : ': ') + ins.join(' / '));
        const works = parts.length ? parts.join(' — ') : (linesOf(s.comment).join(' ') || '—');
        const hasC = s.lat !== null && s.lng !== null && isFinite(s.lat) && isFinite(s.lng);
        const vals = [numOf(s, k), works, hasC ? fmtCoord(s.lat) : '—', hasC ? fmtCoord(s.lng) : '—', lang.levels[lv.idx]];
        const setText = (cell, v) => {
          const ps = parasOf(cell);
          const p = ps[0].xml;
          const rPr = (p.match(/<w:r>\s*(<w:rPr>[\s\S]*?<\/w:rPr>)/) || [, ''])[1];
          const np = pOpen(p) + pPrOf(p) + '<w:r>' + rPr + '<w:t xml:space="preserve">' + esc(v) + '</w:t></w:r></w:p>';
          return cell.slice(0, ps[0].start) + np + '</w:tc>';
        };
        let cells = cc.map((x, i) => setText(x.xml, vals[i]));
        const nl = vals[0].length;
        if (nl > 2) { const z = nl === 3 ? 18 : nl === 4 ? 17 : 15; cells[0] = cells[0].replace(/<w:sz w:val="19"\/><w:szCs w:val="19"\/>/, '<w:sz w:val="' + z + '"/><w:szCs w:val="' + z + '"/>'); }
        // couleur de complexité
        cells[4] = cells[4].replace(/w:fill="[0-9A-Fa-f]{6}"/, 'w:fill="' + lv.fill + '"')
          .replace(/(<w:r><w:rPr>[\s\S]*?<w:color w:val=")[0-9A-Fa-f]{6}/, '$1' + lv.ink61);
        cells[2] = hasC ? cells[2].replace(/(<w:color w:val=")[0-9A-Fa-f]{6}/, "$11F2937") : cells[2];
        cells[3] = hasC ? cells[3].replace(/(<w:color w:val=")[0-9A-Fa-f]{6}/, "$11F2937") : cells[3];
        return stripIds(tpl.slice(0, cc[0].start) + cells.join('') + '</w:tr>');
      }).join('');
      const groupRow = (label) => '<w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="9648" w:type="dxa"/><w:gridSpan w:val="5"/>' +
        '<w:tcBorders><w:top w:val="none" w:sz="0" w:space="0" w:color="FFFFFF"/><w:left w:val="none" w:sz="0" w:space="0" w:color="FFFFFF"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/><w:right w:val="none" w:sz="0" w:space="0" w:color="FFFFFF"/></w:tcBorders>' +
        '<w:shd w:val="clear" w:color="auto" w:fill="E6F6F4"/><w:tcMar><w:top w:w="70" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tcMar><w:vAlign w:val="center"/></w:tcPr>' +
        '<w:p><w:pPr><w:keepNext/></w:pPr><w:r><w:rPr><w:b/><w:bCs/><w:color w:val="0E7C74"/><w:spacing w:val="20"/><w:sz w:val="17"/><w:szCs w:val="17"/></w:rPr><w:t xml:space="preserve">' + esc(label) + '</w:t></w:r></w:p></w:tc></w:tr>';
      const groups = tables.length > 1
        ? tables.map((t, ti) => { const r = rows61For(t.steps || []); return r ? groupRow((t.label ? t.label + ' – ' : '') + String(t.title || '').toUpperCase()) + r : ''; }).join('')
        : rows61For(tables[0].steps || []);
      new61 = head61 + r61[0].xml + groups + tail61;
      // colonnes latitude / longitude assez larges pour « 48.57341 » sur une ligne
      const grid = [...new61.matchAll(/<w:gridCol w:w="(\d+)"\/>/g)].map((m) => +m[1]);
      if (grid.join() === '600,5030,980,1300,1738') {
        const W = [800, 4610, 1250, 1250, 1738];
        let gi = 0;
        new61 = new61.replace(/<w:gridCol w:w="\d+"\/>/g, () => '<w:gridCol w:w="' + W[gi++] + '"/>');
        new61 = new61.replace(/<w:tr(?:\s[^>]*)?>[\s\S]*?<\/w:tr>/g, (row) => {
          if (row.includes('w:gridSpan')) return row;
          let ci = 0;
          return row.replace(/<w:tcW w:w="\d+" w:type="dxa"\/>/g, (m) => (ci < 5 ? '<w:tcW w:w="' + W[ci++] + '" w:type="dxa"/>' : m));
        });
      }
    }

    // ----- réassembler (de la fin vers le début pour garder les positions) -----
    // le paragraphe vide qui suit le tableau est réduit à presque rien : sinon, quand 3 photos
    // remplissent la page, il part seul sur une page blanche avant la partie suivante
    let regionEnd = tbls[i52].end;
    const nextP = doc.slice(regionEnd).match(/^<w:p(?:\s[^>]*)?>(?:<w:pPr>(?:(?!<\/w:pPr>)[\s\S])*<\/w:pPr>)?<\/w:p>/);
    if (nextP && !nextP[0].includes('<w:sectPr')) {
      new52 += '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr></w:pPr></w:p>';
      regionEnd += nextP[0].length;
    }
    const edits = [[{ start: regionStart, end: regionEnd }, new52]];
    if (new61) edits.push([tbls[i61], new61]);
    edits.sort((a, b) => b[0].start - a[0].start).forEach(([t, x]) => { doc = doc.slice(0, t.start) + x + doc.slice(t.end); });

    // ----- nom du projet / client -----
    const name = (project.name || '').trim(), client = (project.client || '').trim();
    const pairs = [[lang.name[0], name.toUpperCase()], [lang.name[1], name], [lang.client[0], client], [lang.client[1], client]];
    doc = replaceAll(doc, pairs);
    for (const f of Object.keys(zip.files)) {
      if (/^word\/(header|footer)\d*\.xml$/.test(f)) {
        zip.file(f, replaceAll(await zip.file(f).async('string'), pairs));
      }
    }
    if (name) {
      let core = await zip.file('docProps/core.xml').async('string');
      core = core.replace(/<dc:title>([^<]*)<\/dc:title>/, (m, t) => '<dc:title>' + t + ' – ' + esc(name) + '</dc:title>');
      zip.file('docProps/core.xml', core);
    }

    if (zip.file('word/settings.xml')) {
      let st = await zip.file('word/settings.xml').async('string');
      if (!/<w:updateFields /.test(st)) {
        const anchor = ['<w:hdrShapeDefaults', '<w:footnotePr', '<w:endnotePr', '<w:compat', '<w:rsids', '</w:settings>'].find((a) => st.includes(a));
        st = st.replace(anchor, '<w:updateFields w:val="true"/>' + anchor);
        zip.file('word/settings.xml', st);
      }
    }
    zip.file('word/document.xml', doc);
    zip.file('word/_rels/document.xml.rels', rels);
    zip.file('[Content_Types].xml', ctypes);
    media.forEach((m) => zip.file('word/media/' + m.name, m.bytes));
    return zip.generateAsync({ type: outputType || 'blob', compression: 'DEFLATE',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  const api = { generate, LEVELS, LANG };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WihaDocGen = api;
})(typeof self !== 'undefined' ? self : this);
