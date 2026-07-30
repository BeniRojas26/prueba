import React, { useState } from 'react';
import { ArrowLeft, Trash2, Edit2, Upload, X } from 'lucide-react';
import './ModalidadesEditor.css';

export default function ModalidadesEditor({ onVolver }) {
  // Lista de modalidades (puedes conectarla a tu API o backend)
  const [modalidades, setModalidades] = useState([
    {
      id: 1,
      imagen: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300',
      titulo: 'Cóctel de bienvenida',
      descripcion: 'Sorprende a tus invitados desde su llegada con un exclusivo cóctel de bienvenida elaborado por nuestros bartenders.'
    },
    {
      id: 2,
      imagen: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=300',
      titulo: 'Coctelería 4 hrs ilimitados',
      descripcion: 'Disfruta de cuatro horas de servicio continuo con una amplia variedad de cócteles preparados al momento.'
    },
    {
      id: 3,
      imagen: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?w=300',
      titulo: 'Coctelería 6 hrs ilimitadas',
      descripcion: 'Mantén el ambiente de tu evento con 6 horas de servicio de coctelería ilimitada y una amplia selección de deliciosos cócteles.'
    },
    {
      id: 4,
      imagen: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=300',
      titulo: 'Puedes personalizar tu servicio',
      descripcion: 'Diseñamos un servicio personalizado para que tu evento sea exactamente como lo imaginas, combinando calidad, atención y detalles únicos.'
    }
  ]);

  // Estados para el Modal (Agregar / Editar)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Formulario
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [imagenPreview, setImagenPreview] = useState(null);

  // Abrir Modal para Crear
  const handleOpenAddModal = () => {
    setEditingId(null);
    setTitulo('');
    setDescripcion('');
    setImagenPreview(null);
    setIsModalOpen(true);
  };

  // Abrir Modal para Editar
  const handleOpenEditModal = (item) => {
    setEditingId(item.id);
    setTitulo(item.titulo);
    setDescripcion(item.descripcion);
    setImagenPreview(item.imagen);
    setIsModalOpen(true);
  };

  // Guardar Cambios / Nueva Modalidad
  const handleSaveModalidad = (e) => {
    e.preventDefault();
    
    if (editingId) {
      // Modificar existente
      setModalidades(modalidades.map(item => 
        item.id === editingId 
          ? { ...item, titulo, descripcion, imagen: imagenPreview || item.imagen }
          : item
      ));
    } else {
      // Crear nueva
      const nuevaModalidad = {
        id: Date.now(),
        titulo,
        descripcion,
        imagen: imagenPreview || 'https://via.placeholder.com/150'
      };
      setModalidades([...modalidades, nuevaModalidad]);
    }

    setIsModalOpen(false);
  };

  // Eliminar
  const handleDelete = (id) => {
    if (confirm('¿Estás seguro de eliminar esta modalidad?')) {
      setModalidades(modalidades.filter(item => item.id !== id));
    }
  };

  // Manejar Carga de Imagen Local
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setImagenPreview(imageUrl);
    }
  };

  return (
    <div className="modalidades-container">
      {/* HEADER DE LA SECCIÓN */}
      <div className="modalidades-header">
        <div className="header-left">
          <button className="btn-back" onClick={onVolver} title="Regresar">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2>Modalidades de Coctelería</h2>
            <p>Administra las modalidades que ofrecemos de tu coctelería.</p>
          </div>
        </div>

        <div className="header-actions">
          <button className="btn-cancel" onClick={onVolver}>Cancelar</button>
          <button className="btn-save-main">Guardar cambios</button>
        </div>
      </div>

      {/* CONTENEDOR TIPO TABLA / CARD */}
      <div className="modalidades-card-table">
        <div className="table-header-grid">
          <span>Imagen</span>
          <span>Título</span>
          <span>Descripción</span>
          <span className="text-right">Acciones</span>
        </div>

        <div className="table-body">
          {modalidades.map((item) => (
            <div key={item.id} className="table-row-grid">
              <div className="col-image">
                <img src={item.imagen} alt={item.titulo} />
              </div>

              <div className="col-titulo">
                <h4>{item.titulo}</h4>
              </div>

              <div className="col-desc">
                <p>{item.descripcion}</p>
              </div>

              <div className="col-acciones">
                <button className="action-btn" onClick={() => handleDelete(item.id)} title="Eliminar">
                  <Trash2 size={18} />
                </button>
                <button className="action-btn" onClick={() => handleOpenEditModal(item)} title="Editar">
                  <Edit2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOTÓN AGREGAR MODALIDAD */}
      <button className="btn-add-modalidad-bottom" onClick={handleOpenAddModal}>
        + Agregar modalidad
      </button>

      {/* MODAL / POP-UP (NUEVA / EDITAR MODALIDAD) */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <div className="modal-title-group">
                <button className="modal-back-btn" onClick={() => setIsModalOpen(false)}>
                  <ArrowLeft size={18} />
                </button>
                <h3>{editingId ? 'Editar modalidad' : 'Agregar modalidad'}</h3>
              </div>
              <button className="modal-close-x" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveModalidad}>
              {/* CAMPO TÍTULO */}
              <div className="form-group">
                <label>Título</label>
                <input 
                  type="text" 
                  placeholder="Ej. Cóctel de bienvenida"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  required
                />
              </div>

              {/* CAMPO DESCRIPCIÓN */}
              <div className="form-group">
                <label>Descripción</label>
                <textarea 
                  rows="3"
                  placeholder="Ej. Surprende a tus invitados desde su llegada..."
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  required
                />
              </div>

              {/* CONTENEDOR DE IMAGEN Y VISTA PREVIA */}
              <div className="image-upload-grid">
                <div className="upload-box-wrapper">
                  <label>Imagen</label>
                  <label className="upload-dropzone">
                    <Upload size={22} className="upload-icon" />
                    <span>Subir imagen</span>
                    <small>gvwvg, PNG, JPG (max. 10MB)</small>
                    <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
                  </label>
                </div>

                <div className="preview-box-wrapper">
                  <label>Vista previa</label>
                  <div className="preview-image-container">
                    {imagenPreview ? (
                      <img src={imagenPreview} alt="Vista previa" />
                    ) : (
                      <div className="no-preview">Sin imagen</div>
                    )}
                  </div>
                </div>
              </div>

              {/* BOTONES ACCIÓN DEL MODAL */}
              <div className="modal-actions">
                <button type="button" className="btn-modal-cancel" onClick={() => setIsModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-modal-submit">
                  {editingId ? 'Guardar cambios' : 'Agregar modalidad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}