import app from "./index.js";

const port = process.env.PORT || 4000;

app.listen(port, () => {
  console.log(`Backend activo en http://localhost:${port}`);
});
