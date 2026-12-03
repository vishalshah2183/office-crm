import type { OfficeFile } from '../../../types';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });

const valueOrFallback = (value?: string | number | null) =>
  value === undefined || value === null || value === '' ? 'N/A' : String(value);

export const printBuildingPermissionSummary = (file: OfficeFile) => {
  const fields: Array<{
    title: string;
    rows: Array<[string, string | number | undefined]>;
  }> = [
    {
      title: 'Applicant & Work Summary',
      rows: [
        ['ODPS Number', file.odps_number],
        ['Applicant Name', file.applicant_name],
        ['Mobile Contact', file.applicant_mobile],
        ['Address', file.applicant_address],
        ['Work Type', file.work_type],
        ['Permission Type', file.permission_type],
      ],
    },
    {
      title: 'Property Survey & Built-up Specifications',
      rows: [
        ['Revenue Survey No', file.revenue_survey_no],
        ['City Survey No', file.city_survey_no],
        ['TP Scheme No', file.tp_scheme_no],
        ['Final Plot No', file.final_plot_no],
        ['Plot No', file.plot_no],
        ['Floors', file.floors],
        [
          'Specific Built-up Area',
          file.specific_built_up_area ? `${file.specific_built_up_area} sq.ft` : undefined,
        ],
      ],
    },
  ];

  const sections = fields.map(({ title, rows }) => `
    <section>
      <h2>${escapeHtml(title)}</h2>
      <dl>
        ${rows.map(([label, value]) => `
          <div class="field">
            <dt>${escapeHtml(label)}</dt>
            <dd>${escapeHtml(valueOrFallback(value))}</dd>
          </div>
        `).join('')}
      </dl>
    </section>
  `).join('');

  const printSheet = document.createElement('div');
  printSheet.className = 'building-permission-print';
  printSheet.innerHTML = `
    <header>
      <h1>Building Permission - Applicant & Property Details</h1>
      ${file.odps_number ? `<div class="reference">ODPS No: ${escapeHtml(file.odps_number)}</div>` : ''}
    </header>
    ${sections}
    <section>
      <h2>Our Services</h2>
      <ul class="services">
        ${['Building Permission', 'Layout Development / Paiki', 'BU Permission', 'Estimate', 'Valuation']
          .map((service) => `<li><span class="service-check" aria-hidden="true"></span>${escapeHtml(service)}</li>`)
          .join('')}
      </ul>
    </section>
    <footer class="studio-footer">
      <img class="studio-logo" src="/logo.png" alt="Deep Designing Studio logo">
      <div class="studio-contact">
        <div><strong>Address:</strong> BH, New SBI Bank, Nr. Anand Chokdi, Borsad, Di. Anand</div>
        <div><strong>Mo.:</strong> 7779071007 / 7016428214</div>
      </div>
    </footer>
  `;

  const printStyles = document.createElement('style');
  printStyles.textContent = `
    .building-permission-print { display: none; }
    @page { size: A4 portrait; margin: 16mm; }
    @media print {
      body > *:not(.building-permission-print) { display: none !important; }
      .building-permission-print {
        position: absolute;
        inset: 0;
        display: flex !important;
        flex-direction: column;
        min-height: 265mm;
        color: #111827;
        font: 12px Arial, sans-serif;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .building-permission-print * { box-sizing: border-box; }
      .building-permission-print header { margin-bottom: 22px; padding-bottom: 12px; border-bottom: 2px solid #111827; }
      .building-permission-print h1 { margin: 0 0 5px; font-size: 19px; }
      .building-permission-print .reference { color: #4b5563; font-size: 11px; }
      .building-permission-print section { margin: 0 0 20px; break-inside: avoid; }
      .building-permission-print h2 { margin: 0 0 10px; padding-bottom: 6px; border-bottom: 1px solid #9ca3af; font-size: 14px; }
      .building-permission-print dl { display: grid; grid-template-columns: 1fr 1fr; gap: 0 18px; margin: 0; }
      .building-permission-print .field { min-height: 48px; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
      .building-permission-print dt { margin-bottom: 5px; color: #4b5563; font-size: 9px; font-weight: bold; text-transform: uppercase; }
      .building-permission-print dd { margin: 0; overflow-wrap: anywhere; font-size: 12px; }
      .building-permission-print .services { display: grid; grid-template-columns: 1fr; gap: 7px; margin: 0; padding: 0; list-style: none; }
      .building-permission-print .services li { display: flex; align-items: center; gap: 8px; }
      .building-permission-print .service-check { width: 10px; height: 10px; border: 1px solid #374151; flex: 0 0 auto; }
      .building-permission-print .studio-footer { display: flex; flex-direction: column; align-items: center; margin-top: auto; padding-top: 16px; break-inside: avoid; }
      .building-permission-print .studio-logo { display: block; width: 76mm; height: 57mm; object-fit: contain; }
      .building-permission-print .studio-contact { display: grid; justify-items: center; gap: 3px; width: 100%; margin-top: 5px; padding: 5px 0; border-top: 1px solid #4b5563; border-bottom: 1px solid #4b5563; text-align: center; font-size: 10px; line-height: 1.4; }
      .building-permission-print .studio-contact strong { font-weight: bold; }
    }
  `;

  const originalTitle = document.title;
  const cleanup = () => {
    printSheet.remove();
    printStyles.remove();
    document.title = originalTitle;
    window.removeEventListener('afterprint', cleanup);
  };

  document.title = `${file.applicant_name} - Deep Designing Studio`;
  document.head.appendChild(printStyles);
  document.body.appendChild(printSheet);
  window.addEventListener('afterprint', cleanup, { once: true });

  const logo = printSheet.querySelector<HTMLImageElement>('.studio-logo');
  if (!logo) {
    cleanup();
    throw new Error('Studio logo is missing from the print layout.');
  }
  if (logo.complete) {
    if (logo.naturalWidth === 0) {
      cleanup();
      window.alert('Unable to load the studio logo. Please try printing again.');
      return;
    }
    window.print();
    return;
  }

  logo.addEventListener('load', () => window.print(), { once: true });
  logo.addEventListener('error', () => {
    cleanup();
    window.alert('Unable to load the studio logo. Please try printing again.');
  }, { once: true });
};
