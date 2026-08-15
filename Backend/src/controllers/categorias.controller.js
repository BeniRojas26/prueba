import conexion from "../config/database.js";

/* =========================================================
   GET: VER CATEGORÍAS
========================================================= */

export const getCategorias = async (req, res) => {
    try {
        const sql = "SELECT * FROM categorias";

        const [resultado] =
            await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {

        console.error(
            "Error al obtener categorías:",
            error
        );

        return res.status(500).json({
            mensaje:
                "Error interno del sistema"
        });
    }
};


/* =========================================================
   POST: CREAR CATEGORÍA
========================================================= */

export const createCategorias = async (req, res) => {
    try {

        const {
            nombre,
            estado
        } = req.body;


        if (!nombre || nombre.trim() === "") {

            return res.status(400).json({
                mensaje:
                    "El nombre de la categoría es obligatorio"
            });

        }


        const sql = `
            INSERT INTO categorias
            (
                nombre,
                estado
            )
            VALUES
            (
                ?,
                ?
            )
        `;


        const [resultado] =
            await conexion.query(
                sql,
                [
                    nombre.trim(),
                    estado || "Activo"
                ]
            );


        return res.status(201).json({

            mensaje:
                "Categoría creada correctamente",

            id:
                resultado.insertId

        });

    } catch (error) {

        console.error(
            "Error al crear categoría:",
            error
        );

        return res.status(500).json({
            mensaje:
                "Error interno del sistema"
        });
    }
};


/* =========================================================
   PUT: ACTUALIZAR CATEGORÍA
========================================================= */

export const updateCategoria = async (req, res) => {
    try {

        const { id } =
            req.params;

        const {
            nombre,
            estado
        } = req.body;


        /* -------------------------------------------------
           VALIDAR ID
        ------------------------------------------------- */

        if (!id) {

            return res.status(400).json({
                mensaje:
                    "El ID de la categoría es obligatorio"
            });

        }


        /* -------------------------------------------------
           VALIDAR NOMBRE
        ------------------------------------------------- */

        if (
            !nombre ||
            nombre.trim() === ""
        ) {

            return res.status(400).json({
                mensaje:
                    "El nombre de la categoría es obligatorio"
            });

        }


        /* -------------------------------------------------
           COMPROBAR QUE EXISTE
        ------------------------------------------------- */

        const [
            categoriaExistente
        ] =
            await conexion.query(
                `
                SELECT
                    id_categoria
                FROM categorias
                WHERE id_categoria = ?
                LIMIT 1
                `,
                [id]
            );


        if (
            categoriaExistente.length === 0
        ) {

            return res.status(404).json({
                mensaje:
                    "Categoría no encontrada"
            });

        }


        /* -------------------------------------------------
           ACTUALIZAR
        ------------------------------------------------- */

        const sql = `
            UPDATE categorias
            SET
                nombre = ?,
                estado = ?
            WHERE id_categoria = ?
        `;


        await conexion.query(
            sql,
            [
                nombre.trim(),
                estado || "Activo",
                id
            ]
        );


        return res.status(200).json({

            mensaje:
                "Categoría actualizada correctamente",

            id_categoria:
                id

        });

    } catch (error) {

        console.error(
            "Error al actualizar categoría:",
            error
        );

        return res.status(500).json({
            mensaje:
                "Error interno del sistema"
        });
    }
};


/* =========================================================
   DELETE: ELIMINAR CATEGORÍA
========================================================= */

export const deleteCategoria = async (req, res) => {
    try {

        const { id } =
            req.params;


        /* -------------------------------------------------
           VALIDAR ID
        ------------------------------------------------- */

        if (!id) {

            return res.status(400).json({
                mensaje:
                    "El ID de la categoría es obligatorio"
            });

        }


        /* -------------------------------------------------
           COMPROBAR QUE EXISTE
        ------------------------------------------------- */

        const [
            categoriaExistente
        ] =
            await conexion.query(
                `
                SELECT
                    id_categoria
                FROM categorias
                WHERE id_categoria = ?
                LIMIT 1
                `,
                [id]
            );


        if (
            categoriaExistente.length === 0
        ) {

            return res.status(404).json({
                mensaje:
                    "Categoría no encontrada"
            });

        }


        /* -------------------------------------------------
           ELIMINAR
        ------------------------------------------------- */

        await conexion.query(
            `
            DELETE FROM categorias
            WHERE id_categoria = ?
            `,
            [id]
        );


        return res.status(200).json({

            mensaje:
                "Categoría eliminada correctamente",

            id_categoria:
                id

        });

    } catch (error) {

        console.error(
            "Error al eliminar categoría:",
            error
        );

        return res.status(500).json({
            mensaje:
                "Error interno del sistema"
        });
    }
};