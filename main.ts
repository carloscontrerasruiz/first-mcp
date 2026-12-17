import { McpServer } from "@modelcontextprotocol/sdk/server/mcp";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio";
import z from "zod";

// Create server
const server = new McpServer({
  name: "Demo",
  version: "1.0.0",
});

// Tools
server.registerTool(
  "featch-weather",
  {
    title: "featch-weather",
    description: "Tool to fetch the citys wheather",
    inputSchema: {
      city: z.string().describe("City name"),
    },
  },
  async ({ city }) => {
    //calls to apis or bussines logic
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=10&language=en&format=json`,
      );
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: `No se encontro informacion para ${city}`,
            },
          ],
        };
      }

      const { country, latitude, longitude } = geoData.results[0];
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m&current=temperature_2m,relative_humidity_2m`;
      const weatherRes = await fetch(weatherUrl);
      const weatherData = await weatherRes.json();

      const { current, current_units } = weatherData;
      //se puede regresar el json directamente como texto y el cliente AI lo interpretara
      return {
        content: [
          {
            type: "text",
            text: `El clima de ${city} / ${country}:`,
          },
          {
            type: "text",
            text: `- Temperatura: ${current.temperature_2m}${current_units.temperature_2m}`,
          },
          {
            type: "text",
            text: `- Humedad: ${current.relative_humidity_2m}${current_units.relative_humidity_2m}`,
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: "text",
            text: `Algo salio mal  ${error}`,
          },
        ],
      };
    }
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);

// npx tsx main.tsx
//npx -y @modelcontextprotocol/inspector npx -y tsx main.ts
