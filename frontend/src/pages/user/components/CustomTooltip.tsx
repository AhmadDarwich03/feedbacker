const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border rounded px-2 py-2">
          <p className="text-l text-black">{payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

export default CustomTooltip;