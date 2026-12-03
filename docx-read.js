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

  function runIsHighlighted(run) {
    const props = (run.children || []).filter(function (child) { return child.name === "rPr"; })[0];
    if (!props) return false;
    return (props.children || []).some(function (child) {
      if (child.name === "highlight") return true;
      if (child.name === "shd") {
        const fill = String(child.attrs.fill || "").toUpperCase();
        return fill && fill !== "AUTO" && fill !== "FFFFFF";
      }
      return false;
    });
  }

  function paragraphText(paragraph) {
    let out = "";
    let highlighted = false;
    let pending = null;
    let runHighlighted = false;
    function walk(node) {
      if (!node || node.type !== "el") return;
      if (node.name === "r") runHighlighted = runIsHighlighted(node);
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

  function cellText(cell) {
    const parts = [];
    let highlighted = false;
    (cell.children || []).forEach(function (child) {
      if (child.type === "el" && child.name === "p") {
        const para = paragraphText(child);
        parts.push(para.text);
        if (para.highlighted) highlighted = true;
      }
    });
    return { text: parts.join("\n"), highlighted: highlighted };
  }

  function tableRows(table) {
    const rows = [];
    (table.children || []).forEach(function (child) {
      if (child.type !== "el" || child.name !== "tr") return;
      const cells = [];
      (child.children || []).forEach(function (cell) {
        if (cell.type === "el" && cell.name === "tc") cells.push(cellText(cell));
      });
      rows.push(cells);
    });
    return rows;
  }

  function blocksFromXml(xml) {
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
        const para = paragraphText(child);
        const text = para.text.replace(/\u00a0/g, " ").trim();
        if (text) blocks.push({ type: "p", text: text });
      } else if (child.name === "tbl") {
        blocks.push({ type: "table", rows: tableRows(child) });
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
    return blocksFromXml(xml);
  }

  root.DocxRead = { readDocx: readDocx, blocksFromXml: blocksFromXml };
})(typeof globalThis !== "undefined" ? globalThis : this);
