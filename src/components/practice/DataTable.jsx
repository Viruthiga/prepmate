/** The table that goes with a data interpretation question. */
export function DataTable({ table }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-80 text-left text-sm">
        <caption className="border-b bg-muted px-3 py-2 text-left font-medium">
          {table.caption}
        </caption>
        <thead>
          <tr className="border-b">
            {table.columns.map((column) => (
              <th key={column} scope="col" className="px-3 py-2 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row[0]} className="border-b last:border-0">
              {row.map((cell, index) => (
                <td key={index} className="px-3 py-2 tabular-nums">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
