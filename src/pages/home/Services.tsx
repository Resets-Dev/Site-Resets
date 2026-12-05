import { Link } from 'react-router-dom';
import { ServiceIcon } from '../../components/ServiceIcon';
import { services, serviceKeys } from '../../config/services';
import { GciService } from './GciService';

const summaries = {
  sistemas:
    'Sistemas e sites pensados pra rotina real da sua empresa, não só pra ficarem bonitos na tela.',
  manutencao:
    'Formatação, limpeza e montagem de PC feitas com calma, sem sumir com sua máquina por semanas.',
  redes:
    'Cabo bem passado, Wi-Fi que cobre o espaço de verdade e servidor configurado sem dor de cabeça.',
  seguranca:
    'Câmera, alarme e controle de acesso instalados certo, pra você confiar que funciona quando precisar.',
};

const tags = {
  sistemas: 'Web & Software',
  manutencao: 'Hardware & PCs',
  redes: 'Conectividade',
  seguranca: 'Monitoramento',
};

export function Services() {
  return (
    <section
      id="servicos"
      className="home-section home-services"
      aria-labelledby="services-title"
    >
      <div className="ds-container">
        <div className="home-intro ds-grid">
          <div>
            <p className="ds-kicker home-kicker">Nossas soluções</p>
            <h2 className="ds-heading" id="services-title">
              O que fazemos.
            </h2>
          </div>
          <p className="ds-copy">
            Não vendemos pacotes fechados. Primeiro escutamos o que sua empresa
            precisa, depois montamos a solução certa, seja um sistema, uma rede
            ou uma câmera bem posicionada.
          </p>
        </div>
        <ul className="home-service-list">
          {serviceKeys.map((key, index) => {
            const service = services[key];
            const cardCore = (
              <>
                <span
                  className={`home-service-card__motif home-service-card__motif--${key}`}
                  aria-hidden="true"
                />
                <span className="home-service-card__head">
                  <span className="home-service-link__icon">
                    <ServiceIcon service={key} size={26} />
                  </span>
                  <span className="home-service-card__meta">
                    <span className="home-service-card__tag">{tags[key]}</span>
                    <span className="home-service-card__index" aria-hidden="true">
                      0{index + 1}
                    </span>
                  </span>
                </span>
                <span className="home-service-card__body">
                  <h3>{service.name}</h3>
                  <p>{summaries[key]}</p>
                </span>
              </>
            );
            return key === 'sistemas' ? (
              <GciService key={key} url={service.path}>
                {cardCore}
              </GciService>
            ) : (
              <li key={key} className="home-service-item">
                <Link
                  to={service.path}
                  className="home-service-link"
                  data-service={key}
                >
                  {cardCore}
                  <span className="home-service-card__foot">
                    <span>Explorar serviço</span>
                    <span className="home-service-link__arrow" aria-hidden="true">
                      ↗
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
