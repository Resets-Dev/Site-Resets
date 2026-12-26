import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
const base = '/showcase/dw/';
const photos = [
  ['obra-1-800.webp', 'Escoramento sob laje de concreto'],
  ['obra-2-480.webp', 'Armadura de aço em escada de concreto'],
  ['obra-3-800.webp', 'Trabalho de armação em escada'],
  ['obra-4-800.webp', 'Estrutura de concreto vista do canteiro'],
  ['obra-5-800.webp', 'Vista interna do escoramento da laje'],
];
export default function DwPreview() {
  const [photo, setPhoto] = useState(0);
  return (
    <div className="dw-case">
      <div
        className="dw-preview-hero"
        style={{
          backgroundImage: `linear-gradient(90deg,#101113f5,#10111388),url(${base}arquitetura-960.webp)`,
        }}
      >
        <div className="dw-preview-nav">
          <img src={base + 'dw-assinatura.webp'} alt="DW Engenharia" />
          <span>Início · Sobre · Serviços · Obras</span>
        </div>
        <div className="dw-preview-copy">
          <small>Engenharia civil em Manaus</small>
          <h2>
            Da fundação ao
            <br />
            <em>acabamento.</em>
          </h2>
          <p>
            Engenharia civil, construção e reformas com responsabilidade técnica
            em cada etapa.
          </p>
          <a
            href="https://dw-engenharia.onrender.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Visitar site oficial <ArrowUpRight size={16} />
          </a>
        </div>
        <img
          className="dw-preview-sculpture"
          src={base + 'dw-escultura-640.webp'}
          alt="Marca tridimensional da DW Engenharia"
        />
      </div>
      <div className="dw-case-text">
        <small>
          Interface reconstituída com materiais originais do projeto
        </small>
        <h3>Engenharia presente em cada etapa.</h3>
        <p>
          A presença digital da DW Engenharia reúne identidade corporativa,
          apresentação dos serviços, etapas construtivas e registros de obras em
          uma experiência responsiva. O site oferece navegação clara e contato
          comercial direto.
        </p>
        <div className="dw-gallery">
          <img src={base + photos[photo][0]} alt={photos[photo][1]} />
          <div>
            <button
              aria-label="Foto anterior"
              onClick={() =>
                setPhoto((photo + photos.length - 1) % photos.length)
              }
            >
              <ChevronLeft />
            </button>
            <span aria-live="polite">
              {photo + 1}/{photos.length} · {photos[photo][1]}
            </span>
            <button
              aria-label="Próxima foto"
              onClick={() => setPhoto((photo + 1) % photos.length)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
