import type {CSVReportData, ICSVHeaders} from 'models';

const CSV_SEPARATOR = ';';
const CSV_ENCLOSING_CHARACTER = '"';

/**
 * Wraps a value in enclosing characters, doubling any inner ones.
 *
 * @param {unknown} value
 * @returns {String}
 */
const formatCsvCell = (value: unknown): string => {
   const text = value === undefined || value === null ? '' : String(value);
   const escaped = text.replace(/"/g, `${CSV_ENCLOSING_CHARACTER}${CSV_ENCLOSING_CHARACTER}`);

   return `${CSV_ENCLOSING_CHARACTER}${escaped}${CSV_ENCLOSING_CHARACTER}`;
};

/**
 * Builds a csv document out of report rows and the header map.
 *
 * @param {CSVReportData[]} data
 * @param {ICSVHeaders[]} headers
 * @param {String} separator
 * @returns {String}
 */
const buildCsv = (
   data: CSVReportData[],
   headers: ICSVHeaders[],
   separator: string = CSV_SEPARATOR
): string => {
   const rows: unknown[][] = [
      headers.map(({label}) => label),
      ...data.map((row) => headers.map(({key}) => row[key]))
   ];

   return rows.map((row) => row.map(formatCsvCell).join(separator)).join('\n');
};

/**
 * Hands a csv document to the browser as a file download.
 * The byte order mark keeps Excel from mangling the Polish characters.
 *
 * @param {String} filename
 * @param {String} content
 * @returns {VoidFunction}
 */
const downloadCsv = (filename: string, content: string): void => {
   const url = URL.createObjectURL(new Blob(['\uFEFF', content], {type: 'text/csv'}));
   const link = document.createElement('a');

   link.href = url;
   link.download = filename;
   document.body.appendChild(link);
   link.click();
   link.remove();

   setTimeout(() => URL.revokeObjectURL(url), 0);
};

export {buildCsv, downloadCsv};
