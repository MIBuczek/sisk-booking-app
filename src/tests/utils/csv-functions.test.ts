import {describe, expect, it} from 'vitest';
import type {CSVReportData, ICSVHeaders} from 'models';
import {buildCsv} from 'utils/functions/csv-functions';

const headers: ICSVHeaders[] = [
   {label: 'Imie i nazwisko', key: 'name'},
   {label: 'Miasto', key: 'city'}
];

const row = (values: Partial<CSVReportData>): CSVReportData => values as CSVReportData;

describe('buildCsv', () => {
   it('writes the header row in the order of the headers', () => {
      expect(buildCsv([], headers)).toBe('"Imie i nazwisko";"Miasto"');
   });

   it('writes one line per row, values in header order', () => {
      const csv = buildCsv(
         [
            row({name: 'Jan Kowalski', city: 'Siechnice'}),
            row({name: 'Anna Nowak', city: 'Radwanice'})
         ],
         headers
      );

      expect(csv).toBe(
         [
            '"Imie i nazwisko";"Miasto"',
            '"Jan Kowalski";"Siechnice"',
            '"Anna Nowak";"Radwanice"'
         ].join('\n')
      );
   });

   it('encloses values, so the separator inside one does not split it', () => {
      const csv = buildCsv([row({name: 'Kowalski; Jan', city: 'Siechnice'})], headers);

      expect(csv.split('\n')[1]).toBe('"Kowalski; Jan";"Siechnice"');
   });

   it('doubles quotes inside a value', () => {
      const csv = buildCsv([row({name: 'Klub "Orzeł"', city: 'Siechnice'})], headers);

      expect(csv.split('\n')[1]).toBe('"Klub ""Orzeł""";"Siechnice"');
   });

   it('renders a missing value as an empty cell', () => {
      const csv = buildCsv([row({name: undefined, city: null as unknown as string})], headers);

      expect(csv.split('\n')[1]).toBe('"";""');
   });

   it('keeps zero and false, which are values and not gaps', () => {
      const csv = buildCsv(
         [row({name: 0 as unknown as string, city: false as unknown as string})],
         headers
      );

      expect(csv.split('\n')[1]).toBe('"0";"false"');
   });

   it('honours a custom separator', () => {
      const csv = buildCsv([row({name: 'Jan', city: 'Siechnice'})], headers, ',');

      expect(csv).toBe('"Imie i nazwisko","Miasto"\n"Jan","Siechnice"');
   });

   it('keeps Polish characters as they are', () => {
      const csv = buildCsv([row({name: 'Żerniki Wrocławskie', city: 'Święta Katarzyna'})], headers);

      expect(csv.split('\n')[1]).toBe('"Żerniki Wrocławskie";"Święta Katarzyna"');
   });
});
