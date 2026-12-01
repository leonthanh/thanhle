import JSZip from "jszip";

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const inlineStringCell = (reference, value, style = "") =>
  `<c r="${reference}" t="inlineStr"${style}><is><t>${escapeXml(value)}</t></is></c>`;

const rowXml = (rowNumber, cells) =>
  `<row r="${rowNumber}">${cells.join("")}</row>`;

export const createTaPhoneTemplate = async () => {
  const zip = new JSZip();

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
  );
  zip.file(
    "xl/workbook.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="TA List" sheetId="1" r:id="rId1"/>
    <sheet name="Instructions" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`
  );
  zip.file(
    "xl/_rels/workbook.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`
  );
  zip.file(
    "xl/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="1"><numFmt numFmtId="164" formatCode="@"/></numFmts>
  <fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
  <fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`
  );
  zip.file(
    "xl/worksheets/sheet1.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols><col min="1" max="1" width="22" customWidth="1" style="1"/><col min="2" max="2" width="30" customWidth="1"/></cols>
  <sheetData>
    ${rowXml(1, [
      inlineStringCell("A1", "Phone"),
      inlineStringCell("B1", "TA name (optional)"),
    ])}
  </sheetData>
</worksheet>`
  );
  zip.file(
    "xl/worksheets/sheet2.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    ${rowXml(1, [inlineStringCell("A1", "Instructions")])}
    ${rowXml(2, [inlineStringCell("A2", "Enter one TA account phone number per row on the TA List sheet.")])}
    ${rowXml(3, [inlineStringCell("A3", "Keep the country-leading zero, for example 0912345678. The Phone column is preformatted as text.")])}
    ${rowXml(4, [inlineStringCell("A4", "TA name is optional and is for reference only. Access is matched by phone number.")])}
    ${rowXml(5, [inlineStringCell("A5", "Save the completed workbook as .xlsx before importing.")])}
  </sheetData>
</worksheet>`
  );

  return zip.generateAsync({
    type: "blob",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
};

const normalizeHeader = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const getColumnIndex = (reference) => {
  const letters = String(reference || "").match(/[A-Z]+/i)?.[0]?.toUpperCase();
  if (!letters) return -1;
  return [...letters].reduce((index, letter) => index * 26 + letter.charCodeAt(0) - 64, 0) - 1;
};

const normalizePhone = (value) => {
  let phone = String(value ?? "").trim().replace(/\D/g, "");
  if (phone.startsWith("84")) phone = `0${phone.slice(2)}`;
  if (phone.length === 9) phone = `0${phone}`;
  return /^0\d{9}$/.test(phone) ? phone : "";
};

const getCellValue = (cell, sharedStrings) => {
  const type = cell.getAttribute("t");
  if (type === "inlineStr") {
    return [...cell.getElementsByTagNameNS("*", "t")]
      .map((textNode) => textNode.textContent || "")
      .join("");
  }

  const value = cell.getElementsByTagNameNS("*", "v")[0]?.textContent || "";
  if (type === "s") return sharedStrings[Number(value)] || "";
  return value;
};

const resolveWorksheetPath = (target) => {
  const segments = [];
  const path = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
  path.split("/").forEach((segment) => {
    if (segment === "..") segments.pop();
    else if (segment && segment !== ".") segments.push(segment);
  });
  return segments.join("/");
};

export const parseTaPhoneWorkbook = async (arrayBuffer) => {
  let zip;
  try {
    zip = await JSZip.loadAsync(arrayBuffer);
  } catch {
    throw new Error("Không thể đọc file Excel. Vui lòng chọn file .xlsx hợp lệ.");
  }

  const workbookFile = zip.file("xl/workbook.xml");
  const relationshipFile = zip.file("xl/_rels/workbook.xml.rels");
  if (!workbookFile || !relationshipFile) {
    throw new Error("File không có cấu trúc Excel .xlsx hợp lệ.");
  }

  const [workbookXml, relationshipsXml] = await Promise.all([
    workbookFile.async("string"),
    relationshipFile.async("string"),
  ]);
  const parser = new DOMParser();
  const workbook = parser.parseFromString(workbookXml, "application/xml");
  const relationships = parser.parseFromString(relationshipsXml, "application/xml");
  const sheet = workbook.getElementsByTagNameNS("*", "sheet")[0];
  if (!sheet) throw new Error("Workbook không có sheet dữ liệu.");

  const relationshipId = sheet.getAttributeNS(
    "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "id"
  );
  const relationship = [...relationships.getElementsByTagNameNS("*", "Relationship")]
    .find((item) => item.getAttribute("Id") === relationshipId);
  if (!relationship) throw new Error("Không tìm thấy sheet dữ liệu trong workbook.");

  const worksheetPath = resolveWorksheetPath(relationship.getAttribute("Target") || "");
  const worksheetFile = zip.file(worksheetPath);
  if (!worksheetFile) throw new Error("Không tìm thấy nội dung sheet dữ liệu.");

  const sharedStringsFile = zip.file("xl/sharedStrings.xml");
  const [worksheetXml, sharedStringsXml] = await Promise.all([
    worksheetFile.async("string"),
    sharedStringsFile ? sharedStringsFile.async("string") : Promise.resolve(""),
  ]);
  const worksheet = parser.parseFromString(worksheetXml, "application/xml");
  const sharedStrings = sharedStringsXml
    ? [...parser.parseFromString(sharedStringsXml, "application/xml").getElementsByTagNameNS("*", "si")]
      .map((item) => [...item.getElementsByTagNameNS("*", "t")]
        .map((textNode) => textNode.textContent || "")
        .join(""))
    : [];
  const rows = [...worksheet.getElementsByTagNameNS("*", "row")].map((row) => {
    const values = [];
    [...row.getElementsByTagNameNS("*", "c")].forEach((cell) => {
      values[getColumnIndex(cell.getAttribute("r"))] = getCellValue(cell, sharedStrings);
    });
    return { rowNumber: Number(row.getAttribute("r")) || 0, values };
  });

  if (!rows.length) throw new Error("Sheet dữ liệu đang trống.");
  const phoneColumn = rows[0].values.findIndex((value) =>
    ["phone", "phone number", "mobile", "mobile number", "so dien thoai", "sdt"]
      .includes(normalizeHeader(value))
  );
  if (phoneColumn < 0) {
    throw new Error("Không tìm thấy cột Phone hoặc Số điện thoại trong dòng tiêu đề.");
  }

  const phones = [];
  const invalidRows = [];
  rows.slice(1).forEach(({ rowNumber, values }) => {
    const value = String(values[phoneColumn] || "").trim();
    if (!value) return;
    const phone = normalizePhone(value);
    if (!phone) {
      invalidRows.push(rowNumber);
      return;
    }
    phones.push(phone);
  });

  return {
    phones: [...new Set(phones)],
    invalidRows,
  };
};
