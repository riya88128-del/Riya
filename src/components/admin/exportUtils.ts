/**
 * Utility functions for exporting admin collections (Enquiries, Feedbacks, Blogs, Events) to CSV.
 */

export function exportToCSV(data: any[], headers: string[], keyMap: Record<string, string>, filename: string) {
  const csvRows: string[] = [];
  
  // Header row
  csvRows.push(headers.join(','));
  
  // Data rows
  for (const item of data) {
    const values = headers.map(header => {
      const key = keyMap[header];
      let val = item[key] ?? '';
      
      // If it's an object or array, convert to string
      if (typeof val === 'object') {
        val = JSON.stringify(val);
      }
      
      // Escape double quotes and handle carriage returns/new lines
      const escaped = ('' + val)
        .replace(/"/g, '""') // Excel expects double double-quotes to escape a quote
        .replace(/\n/g, ' ') // Replace newlines with spaces to avoid breaking CSV rows
        .replace(/\r/g, '');
        
      return `"${escaped}"`; // wrap in double quotes
    });
    csvRows.push(values.join(','));
  }
  
  // Download blob
  const csvContent = '\ufeff' + csvRows.join('\n'); // Add UTF-8 BOM for proper Excel encoding
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
