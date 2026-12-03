/* Read tables and paragraphs out of a .docx file in the browser.
   A docx is a zip archive; word/document.xml holds the body. */
(function (root) {
  function decodeXml(text) {
    return text
      .replace(/&#x([0-9a-fA-F]+);/g, function (_, hex) {
        return String.fromCodePoint(parseInt(hex, 16));
      })
      .replace(/&#(\d+);/g, function (_, num) {
        return String.fromCodePoint(parseInt(num, 10));
      })
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, "&");
  }

  function localName(name) {
    const colon = name.lastIndexOf(":");
    return colon === -1 ? name : name.slice(colon + 1);
  }

  function parseAttrs(raw) {
    const attrs = {};
    const re = /([\w:.-]+)\s*=\s*"([^"]*)"/g;
    let match = re.exec(raw);
    while (match) {
      attrs[localName(match[1])] = decodeXml(match[2]);
      match = re.exec(raw);
    }
    return attrs;
  }

  function tagEnd(xml, start) {
    let quote = "";
    for (let i = start; i < xml.length; i += 1) {
      const ch = xml[i];
      if (quote) {
        if (ch === quote) quote = "";
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        continue;
      }
      if (ch === ">") return i;
    }
    return -1;
  }

  function parseXml(xml) {
    let i = 0;
    function parseChildren(stop) {
      const children = [];
      while (i < xml.length) {
        if (xml[i] !== "<") {
          const next = xml.indexOf("<", i);
          const end = next === -1 ? xml.length : next;
          const text = xml.slice(i, end);
          if (text.trim()) children.push({ type: "text", text: decodeXml(text) });
          i = end;
          continue;
        }
        if (xml.startsWith("</", i)) {
          const end = xml.indexOf(">", i);
          const name = localName(xml.slice(i + 2, end).trim());
          i = end + 1;
          if (!stop || name === stop) return children;
          continue;
        }
        if (xml.startsWith("<?", i) || xml.startsWith("<!", i)) {
          const end = xml.indexOf(">", i);
          i = end + 1;
          continue;
        }
        const end = tagEnd(xml, i + 1);
        let raw = xml.slice(i + 1, end).trim();
        i = end + 1;
        const self = raw.endsWith("/");
        if (self) raw = raw.slice(0, -1).trim();
        const space = raw.search(/\s/);
        const name = localName(space === -1 ? raw : raw.slice(0, space));
        const attrs = space === -1 ? {} : parseAttrs(raw.slice(space));
        const node = { type: "el", name: name, attrs: attrs, children: [] };
        if (!self) node.children = parseChildren(name);
        children.push(node);
      }
      return children;
    }
    return parseChildren("");
  }

  function findEl(node, name) {
    if (!node || node.type !== "el") return null;
    if (node.name === name) return node;
    const children = node.children || [];
    for (let i = 0; i < children.length; i += 1) {
      const found = findEl(children[i], name);
      if (found) return found;
    }
    return null;
  }

  function textOf(node) {
    if (!node) return "";
    if (node.type === "text") return node.text;
    return (node.children || []).map(textOf).join("");
  }

  function isBox(text) {
    return /^[\s☐☑□■✓✔]*$/.test(text) && /[☐☑□■✓✔]/.test(text);
  }

  const BRAND_FILLS = {
    "01332B": true,
    "0A6B5C": true,
    F1F6F4: true,
    E7F6EE: true,
    D6F0DF: true,
    F3F7F5: true,
    D5E6DE: true,
    B7D4C8: true,
    D7EEE3: true,
  };

  function markerFill(fill) {
    const value = String(fill || "").toUpperCase();
    if (!value || value === "AUTO" || value === "FFFFFF") return false;
    if (BRAND_FILLS[value]) return false;
    return true;
  }

  function propsAreHighlighted(props, styleIds) {
    if (!props) return false;
    return (props.children || []).some(function (child) {
      if (child.name === "highlight") {
        const val = String(child.attrs.val || "").toLowerCase();
        return val !== "none" && val !== "white";
      }
      if (child.name === "shd") return markerFill(child.attrs.fill);
      if (child.name === "rStyle") {
        const id = child.attrs.val || child.attrs.styleId || "";
        return !!(styleIds && styleIds[id]);
      }
      return false;
    });
  }

  function runIsHighlighted(run, styleIds) {
    const props = (run.children || []).filter(function (child) { return child.name === "rPr"; })[0];
    return propsAreHighlighted(props, styleIds);
  }

  function paragraphText(paragraph, styleIds) {
    let out = "";
    let highlighted = false;
    let pending = null;
    let runHighlighted = false;
    const pPr = (paragraph.children || []).filter(function (child) { return child.name === "pPr"; })[0];
    if (propsAreHighlighted(pPr && (pPr.children || []).filter(function (child) { return child.name === "rPr"; })[0], styleIds)) {
      highlighted = true;
    }
    function walk(node) {
      if (!node || node.type !== "el") return;
      if (node.name === "r") runHighlighted = runIsHighlighted(node, styleIds);
      if (runHighlighted) highlighted = true;
      if (node.name === "checked") {
        pending = node.attrs.val === "1" ? "1" : "0";
      }
      if (node.name === "t") {
        const text = textOf(node);
        if (pending !== null && (isBox(text) || text === "")) {
          out += pending === "1" ? "☑" : "☐";
          pending = null;
          return;
        }
        if (pending !== null) {
          out += pending === "1" ? "☑" : "☐";
          pending = null;
        }
        out += text;
        return;
      }
      if (node.name === "br" || node.name === "cr") {
        out += "\n";
        return;
      }
      if (node.name === "tab") {
        out += "\t";
        return;
      }
      (node.children || []).forEach(walk);
      if (node.name === "r") runHighlighted = false;
    }
    (paragraph.children || []).forEach(walk);
    return { text: out, highlighted: highlighted };
  }

  function cellText(cell, styleIds) {
    const parts = [];
    let highlighted = false;
    const tcPr = (cell.children || []).filter(function (child) { return child.name === "tcPr"; })[0];
    if (tcPr && (tcPr.children || []).some(function (child) { return child.name === "shd" && markerFill(child.attrs.fill); })) {
      highlighted = true;
    }
    (cell.children || []).forEach(function (child) {
      if (child.type === "el" && child.name === "p") {
        const para = paragraphText(child, styleIds);
        parts.push(para.text);
        if (para.highlighted) highlighted = true;
      }
    });
    return { text: parts.join("\n"), highlighted: highlighted };
  }

  function tableRows(table, styleIds) {
    const rows = [];
    (table.children || []).forEach(function (child) {
      if (child.type !== "el" || child.name !== "tr") return;
      const cells = [];
      (child.children || []).forEach(function (cell) {
        if (cell.type === "el" && cell.name === "tc") cells.push(cellText(cell, styleIds));
      });
      rows.push(cells);
    });
    return rows;
  }

  function highlightedStyleIds(stylesXml) {
    const ids = {};
    if (!stylesXml) return ids;
    const tree = parseXml(stylesXml);
    const styles = [];
    function walk(node) {
      if (!node || node.type !== "el") return;
      if (node.name === "style") styles.push(node);
      (node.children || []).forEach(walk);
    }
    tree.forEach(walk);
    const byId = {};
    styles.forEach(function (style) {
      const id = style.attrs.styleId;
      if (id) byId[id] = style;
    });
    function styleMarked(id, seen) {
      if (!id || seen[id]) return false;
      if (ids[id]) return true;
      const style = byId[id];
      if (!style) return false;
      seen[id] = true;
      const rPr = (style.children || []).filter(function (child) { return child.name === "rPr"; })[0];
      if (propsAreHighlighted(rPr, {})) return true;
      const based = (style.children || []).filter(function (child) { return child.name === "basedOn"; })[0];
      return based ? styleMarked(based.attrs.val, seen) : false;
    }
    Object.keys(byId).forEach(function (id) {
      if (styleMarked(id, {})) ids[id] = true;
    });
    return ids;
  }

  function blocksFromXml(xml, styleIds) {
    const tree = parseXml(xml);
    let body = null;
    for (let i = 0; i < tree.length; i += 1) {
      body = findEl(tree[i], "body");
      if (body) break;
    }
    if (!body) throw new Error("This Word file has no document body.");
    const blocks = [];
    (body.children || []).forEach(function (child) {
      if (child.type !== "el") return;
      if (child.name === "p") {
        const para = paragraphText(child, styleIds);
        const text = para.text.replace(/\u00a0/g, " ").trim();
        if (text) blocks.push({ type: "p", text: text });
      } else if (child.name === "tbl") {
        blocks.push({ type: "table", rows: tableRows(child, styleIds) });
      }
    });
    return blocks;
  }

  function readUint16(view, offset) {
    return view.getUint16(offset, true);
  }

  function readUint32(view, offset) {
    return view.getUint32(offset, true);
  }

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("This browser cannot open Word files.");
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  async function unzip(buffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let eocd = -1;
    const start = Math.max(0, bytes.length - 66000);
    for (let i = bytes.length - 22; i >= start; i -= 1) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) throw new Error("That file is not a Word briefing (.docx).");
    const count = readUint16(view, eocd + 10);
    let offset = readUint32(view, eocd + 16);
    const files = {};
    for (let n = 0; n < count; n += 1) {
      if (view.getUint32(offset, true) !== 0x02014b50) break;
      const method = readUint16(view, offset + 10);
      const compSize = readUint32(view, offset + 20);
      const nameLen = readUint16(view, offset + 28);
      const extraLen = readUint16(view, offset + 30);
      const commentLen = readUint16(view, offset + 32);
      const localOffset = readUint32(view, offset + 42);
      const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLen));
      const localNameLen = readUint16(view, localOffset + 26);
      const localExtraLen = readUint16(view, localOffset + 28);
      const dataStart = localOffset + 30 + localNameLen + localExtraLen;
      const compressed = bytes.subarray(dataStart, dataStart + compSize);
      if (method === 0) files[name] = compressed;
      else if (method === 8) files[name] = await inflateRaw(compressed);
      offset += 46 + nameLen + extraLen + commentLen;
    }
    return files;
  }

  async function readDocx(buffer) {
    const files = await unzip(buffer);
    const xmlBytes = files["word/document.xml"];
    if (!xmlBytes) throw new Error("That file is not a Word briefing (.docx).");
    const xml = new TextDecoder("utf-8").decode(xmlBytes);
    const stylesBytes = files["word/styles.xml"];
    const styleIds = stylesBytes ? highlightedStyleIds(new TextDecoder("utf-8").decode(stylesBytes)) : {};
    return blocksFromXml(xml, styleIds);
  }

  root.DocxRead = { readDocx: readDocx, blocksFromXml: blocksFromXml, highlightedStyleIds: highlightedStyleIds };
})(typeof globalThis !== "undefined" ? globalThis : this);
