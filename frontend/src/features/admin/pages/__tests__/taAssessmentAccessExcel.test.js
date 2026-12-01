import JSZip from "jszip";
import {
  createTaPhoneTemplate,
  parseTaPhoneWorkbook,
} from "../taAssessmentAccessExcel";

const createWorkbook = async (rows, useSharedStrings = false) => {
  const zip = new JSZip();
  const sharedStrings = [];
  zip.file(
    "xl/workbook.xml",
    `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="TA List" sheetId="1" r:id="rId1"/></sheets></workbook>`
  );
  zip.file(
    "xl/_rels/workbook.xml.rels",
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`
  );
  zip.file(
    "xl/worksheets/sheet1.xml",
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows
      .map(
        (row, rowIndex) =>
          `<row r="${rowIndex + 1}">${row
            .map(
              (value, columnIndex) => {
                const reference = `${String.fromCharCode(65 + columnIndex)}${rowIndex + 1}`;
                if (!useSharedStrings) {
                  return `<c r="${reference}" t="inlineStr"><is><t>${value}</t></is></c>`;
                }

                let stringIndex = sharedStrings.indexOf(value);
                if (stringIndex < 0) {
                  stringIndex = sharedStrings.push(value) - 1;
                }
                return `<c r="${reference}" t="s"><v>${stringIndex}</v></c>`;
              }
            )
            .join("")}</row>`
      )
      .join("")}</sheetData></worksheet>`
  );
  if (useSharedStrings) {
    zip.file(
      "xl/sharedStrings.xml",
      `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${sharedStrings.length}" uniqueCount="${sharedStrings.length}">${sharedStrings
        .map((value) => `<si><t>${value}</t></si>`)
        .join("")}</sst>`
    );
  }
  return zip.generateAsync({ type: "arraybuffer" });
};

describe("TA assessment Excel import", () => {
  test("creates a downloadable workbook that uses the expected phone header", async () => {
    const template = await createTaPhoneTemplate();
    const workbook = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(template);
    });

    expect(template.type).toBe(
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    await expect(parseTaPhoneWorkbook(workbook)).resolves.toEqual({
      phones: [],
      invalidRows: [],
    });
  });

  test("reads phone columns, preserves leading zeros, normalizes country codes, and reports invalid rows", async () => {
    const workbook = await createWorkbook([
      ["Số điện thoại", "Tên TA"],
      ["+84 912 345 678", "Trợ giảng A"],
      ["912345679", "Trợ giảng B"],
      ["not a phone", "Trợ giảng C"],
    ]);

    await expect(parseTaPhoneWorkbook(workbook)).resolves.toEqual({
      phones: ["0912345678", "0912345679"],
      invalidRows: [4],
    });
  });

  test("rejects workbooks without a phone header", async () => {
    const workbook = await createWorkbook([
      ["Name", "Email"],
      ["TA", "ta@example.test"],
    ]);

    await expect(parseTaPhoneWorkbook(workbook)).rejects.toThrow(
      "Không tìm thấy cột Phone hoặc Số điện thoại"
    );
  });

  test("reads phone cells stored in Excel shared strings", async () => {
    const workbook = await createWorkbook(
      [
        ["Phone"],
        ["0912345678"],
      ],
      true
    );

    await expect(parseTaPhoneWorkbook(workbook)).resolves.toEqual({
      phones: ["0912345678"],
      invalidRows: [],
    });
  });
});
