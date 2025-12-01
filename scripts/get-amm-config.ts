import fetch from "node-fetch";

async function getAmmConfigId() {
  const resp = await fetch("https://api.raydium.io/v2/sdk/devnet/ammConfig.json");
  const raw = await resp.json();
  console.log(raw);
  
  const configs: any[] = Array.isArray(raw) ? raw : raw.data ?? [];
  if (!Array.isArray(configs) || configs.length === 0) {
    throw new Error("ammConfig.json không có dữ liệu hợp lệ");
  }

  console.log("Available AmmConfig IDs:", configs.map((c: any) => c.id));
  return configs[0].id; // chọn cái đầu tiên
}

getAmmConfigId().then((id) => console.log("Selected AmmConfig ID:", id));


