interface ProductGuidesProps {
  type: 'garment' | 'hardware';
  onClose: () => void;
}

export function ProductGuides({ type, onClose }: ProductGuidesProps) {
  if (type === 'garment') {
    return (
      <div className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/15 p-4 text-xs space-y-2">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-[#1C1B19]">Garment Measurements (Inches)</p>
          <button
            type="button"
            onClick={onClose}
            className="text-[#625D55] hover:text-[#1C1B19] cursor-pointer"
          >
            Close
          </button>
        </div>
        <table className="w-full text-left font-mono tabular-nums">
          <thead className="text-[#625D55] border-b border-[#1C1B19]/10">
            <tr>
              <th className="py-1.5 font-medium">Size</th>
              <th className="py-1.5 font-medium">Chest</th>
              <th className="py-1.5 font-medium">Shoulder</th>
              <th className="py-1.5 font-medium">Length</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1C1B19]/8 text-[#1C1B19]">
            <tr><td className="py-1.5">S</td><td>39"</td><td>17.5"</td><td>28"</td></tr>
            <tr><td className="py-1.5">M</td><td>41"</td><td>18.2"</td><td>29"</td></tr>
            <tr><td className="py-1.5">L</td><td>43.5"</td><td>19"</td><td>30"</td></tr>
            <tr><td className="py-1.5">XL</td><td>46"</td><td>19.8"</td><td>30.5"</td></tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/15 p-4 text-xs space-y-2 text-[#32302C]">
      <div className="flex items-center justify-between">
        <p className="font-semibold text-[#1C1B19]">Architectural Installation Notes</p>
        <button
          type="button"
          onClick={onClose}
          className="text-[#625D55] hover:text-[#1C1B19] cursor-pointer"
        >
          Close
        </button>
      </div>
      <ul className="space-y-1.5 list-disc pl-4">
        <li>Supplied with M4 solid-thread rear bolts (25 mm &amp; 35 mm lengths for cabinet doors 16–28 mm thick).</li>
        <li>Door levers fit standard 35 mm–50 mm interior timber doors with an 8 mm heavy-duty steel spindle.</li>
        <li>Need custom screw lengths or bulk room-by-room hardware packing? Mention it in your Checkout Note or call our Thongju desk.</li>
      </ul>
    </div>
  );
}
