import React from 'react';

export type PropertyModuleId = 'mercado' | 'casa' | 'marcenaria';

interface PropertyXRayBlueprintProps {
  activeModule: PropertyModuleId;
  onSelectModule: (id: PropertyModuleId) => void;
}

/**
 * Planta técnica e corte esquemático limpo em SVG vetorial representando o complexo de 900 m²
 * na Av. Antônio J. Tavares, 155 (Mercado térreo + Casa superior + Marcenaria anexa locada).
 */
export const PropertyXRayBlueprint: React.FC<PropertyXRayBlueprintProps> = ({
  activeModule,
  onSelectModule,
}) => {
  const isMercado = activeModule === 'mercado';
  const isCasa = activeModule === 'casa';
  const isMarcenaria = activeModule === 'marcenaria';

  return (
    <div className="w-full rounded-xl bg-[#0D0D11] border border-white/10 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-white/8 text-xs">
        <span className="font-medium text-[#E7E5E0]">
          Diagrama Técnico de Implantação & Corte Esquemático
        </span>
        <span className="font-mono tabular-nums text-[#A8A29E]">
          Área Total: 900 m² · Frente Av. Antônio J. Tavares, 155
        </span>
      </div>

      <svg
        viewBox="0 0 820 430"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Diagrama técnico dos 900 m² do Mercado Vila: Mercado térreo, Casa superior e Marcenaria anexa locada"
      >
        <defs>
          <pattern
            id="blueprintGrid"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="rgba(255,255,255,0.04)"
              strokeWidth="1"
            />
          </pattern>
          <pattern
            id="hatchGold"
            width="8"
            height="8"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="8"
              stroke="rgba(212,175,55,0.28)"
              strokeWidth="1.5"
            />
          </pattern>
        </defs>

        {/* Malha técnica de prancha arquitetônica */}
        <rect
          x="12"
          y="12"
          width="796"
          height="406"
          rx="8"
          fill="#09090D"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />
        <rect x="12" y="12" width="796" height="406" rx="8" fill="url(#blueprintGrid)" />

        {/* === LADO ESQUERDO: PLANTA DE IMPLANTAÇÃO (TERRENO 900 m²) === */}
        <text
          x="42"
          y="44"
          fill="#A8A29E"
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
        >
          PLANTA DE IMPLANTAÇÃO · TERRENO 900 m²
        </text>

        {/* Perímetro total do terreno de 900 m² */}
        <rect
          x="42"
          y="64"
          width="370"
          height="268"
          fill="rgba(212,175,55,0.03)"
          stroke="#D4AF37"
          strokeWidth="1.5"
          strokeDasharray="6 4"
        />

        {/* Cotas externas */}
        <line x1="42" y1="346" x2="412" y2="346" stroke="rgba(212,175,55,0.6)" strokeWidth="1" />
        <line x1="42" y1="341" x2="42" y2="351" stroke="rgba(212,175,55,0.6)" strokeWidth="1" />
        <line x1="412" y1="341" x2="412" y2="351" stroke="rgba(212,175,55,0.6)" strokeWidth="1" />
        <text
          x="227"
          y="364"
          textAnchor="middle"
          fill="#D4AF37"
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
        >
          TESTADA COMERCIAL · AV. ANTÔNIO J. TAVARES, 155
        </text>

        {/* Faixa viária da avenida */}
        <rect
          x="42"
          y="376"
          width="370"
          height="24"
          fill="rgba(255,255,255,0.04)"
          stroke="rgba(255,255,255,0.09)"
        />
        <line
          x1="56"
          y1="388"
          x2="398"
          y2="388"
          stroke="rgba(255,255,255,0.22)"
          strokeDasharray="10 8"
          strokeWidth="1"
        />
        <text
          x="227"
          y="392"
          textAnchor="middle"
          fill="#D6D3CD"
          fontSize="9.5"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="600"
        >
          EIXO BANCÁRIO E COMERCIAL DO CENTRO DE PENHA
        </text>

        {/* BLOCO 1 (PLANTA): MERCADO VILA TÉRREO + PROJEÇÃO SUPERIOR */}
        <g
          onClick={() => onSelectModule('mercado')}
          className="cursor-pointer transition-opacity"
        >
          <rect
            x="56"
            y="174"
            width="342"
            height="144"
            rx="3"
            fill={isMercado ? 'rgba(212,175,55,0.22)' : 'rgba(255,255,255,0.05)'}
            stroke={isMercado ? '#F2D57E' : 'rgba(255,255,255,0.28)'}
            strokeWidth={isMercado ? '2' : '1.2'}
          />
          {isMercado && (
            <rect x="56" y="174" width="342" height="144" fill="url(#hatchGold)" />
          )}
          <text
            x="72"
            y="202"
            fill={isMercado ? '#F8F6F0' : '#D6D3CD'}
            fontSize="13"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="700"
          >
            01. Mercado Vila (Pavimento Térreo)
          </text>
          <text
            x="72"
            y="222"
            fill="#A8A29E"
            fontSize="10.5"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Salão varejista ativo · Frente direta à avenida
          </text>
          <text
            x="72"
            y="240"
            fill="#D4AF37"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            ACESSO PRINCIPAL + CARGA E ESTACIONAMENTO FRONTAL
          </text>
          {/* Marcação de portas frontais */}
          <line x1="160" y1="318" x2="294" y2="318" stroke="#D4AF37" strokeWidth="3.5" />
          <text
            x="227"
            y="307"
            textAnchor="middle"
            fill="#F2D57E"
            fontSize="9.5"
            fontFamily="JetBrains Mono, monospace"
          >
            FACHADA ATIVA Nº 155
          </text>
        </g>

        {/* BLOCO 3 (PLANTA): MARCENARIA ANEXA LOCADA */}
        <g
          onClick={() => onSelectModule('marcenaria')}
          className="cursor-pointer transition-opacity"
        >
          <rect
            x="56"
            y="78"
            width="224"
            height="84"
            rx="3"
            fill={isMarcenaria ? 'rgba(212,175,55,0.22)' : 'rgba(255,255,255,0.04)'}
            stroke={isMarcenaria ? '#F2D57E' : 'rgba(255,255,255,0.24)'}
            strokeWidth={isMarcenaria ? '2' : '1.2'}
          />
          {isMarcenaria && (
            <rect x="56" y="78" width="224" height="84" fill="url(#hatchGold)" />
          )}
          <text
            x="70"
            y="104"
            fill={isMarcenaria ? '#F8F6F0' : '#D6D3CD'}
            fontSize="12"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="700"
          >
            03. Marcenaria Anexa
          </text>
          <text
            x="70"
            y="122"
            fill="#A8A29E"
            fontSize="10"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Locação ativa · Zero Carry Cost
          </text>
          <text
            x="70"
            y="142"
            fill="#D4AF37"
            fontSize="9.5"
            fontFamily="JetBrains Mono, monospace"
          >
            RECEITA RECORRENTE IMEDIATA
          </text>
        </g>

        {/* Área de apoio / circulação lateral */}
        <rect
          x="292"
          y="78"
          width="106"
          height="84"
          rx="3"
          fill="rgba(255,255,255,0.02)"
          stroke="rgba(255,255,255,0.14)"
          strokeDasharray="4 3"
        />
        <text
          x="345"
          y="116"
          textAnchor="middle"
          fill="#A8A29E"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
        >
          PÁTIO / APOIO
        </text>
        <text
          x="345"
          y="132"
          textAnchor="middle"
          fill="#78716C"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          EXPANSÃO
        </text>

        {/* === DIVISOR VERTICAL === */}
        <line
          x1="444"
          y1="36"
          x2="444"
          y2="394"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />

        {/* === LADO DIREITO: CORTE ESQUEMÁTICO VERTICAL (ELEVAÇÃO) === */}
        <text
          x="472"
          y="44"
          fill="#A8A29E"
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
        >
          CORTE AA · VOLUMETRIA ATUAL EM OPERAÇÃO
        </text>

        {/* Linha do solo */}
        <line
          x1="468"
          y1="322"
          x2="784"
          y2="322"
          stroke="#D4AF37"
          strokeWidth="1.5"
        />
        <text
          x="784"
          y="338"
          textAnchor="end"
          fill="#A8A29E"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
        >
          NÍVEL DA AV. ANTÔNIO J. TAVARES (+0,00 m)
        </text>

        {/* CORTE: CASA SUPERIOR */}
        <g
          onClick={() => onSelectModule('casa')}
          className="cursor-pointer"
        >
          {/* Telhado esquemático limpo */}
          <polygon
            points="484,148 594,104 704,148"
            fill={isCasa ? 'rgba(212,175,55,0.16)' : 'rgba(255,255,255,0.03)'}
            stroke={isCasa ? '#F2D57E' : 'rgba(255,255,255,0.22)'}
            strokeWidth="1.2"
          />
          <rect
            x="492"
            y="148"
            width="204"
            height="80"
            fill={isCasa ? 'rgba(212,175,55,0.24)' : 'rgba(255,255,255,0.05)'}
            stroke={isCasa ? '#F2D57E' : 'rgba(255,255,255,0.28)'}
            strokeWidth={isCasa ? '2' : '1.2'}
          />
          <text
            x="594"
            y="182"
            textAnchor="middle"
            fill={isCasa ? '#F8F6F0' : '#D6D3CD'}
            fontSize="12"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="700"
          >
            02. Casa Superior
          </text>
          <text
            x="594"
            y="200"
            textAnchor="middle"
            fill="#A8A29E"
            fontSize="10"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Residência ou salas executivas
          </text>
        </g>

        {/* CORTE: MERCADO TÉRREO */}
        <g
          onClick={() => onSelectModule('mercado')}
          className="cursor-pointer"
        >
          <rect
            x="492"
            y="228"
            width="204"
            height="94"
            fill={isMercado ? 'rgba(212,175,55,0.24)' : 'rgba(255,255,255,0.05)'}
            stroke={isMercado ? '#F2D57E' : 'rgba(255,255,255,0.28)'}
            strokeWidth={isMercado ? '2' : '1.2'}
          />
          <text
            x="594"
            y="268"
            textAnchor="middle"
            fill={isMercado ? '#F8F6F0' : '#D6D3CD'}
            fontSize="12"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="700"
          >
            01. Mercado Vila (Térreo)
          </text>
          <text
            x="594"
            y="286"
            textAnchor="middle"
            fill="#A8A29E"
            fontSize="10"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Operação comercial consolidada
          </text>
        </g>

        {/* CORTE: MARCENARIA ANEXA */}
        <g
          onClick={() => onSelectModule('marcenaria')}
          className="cursor-pointer"
        >
          <rect
            x="706"
            y="246"
            width="74"
            height="76"
            fill={isMarcenaria ? 'rgba(212,175,55,0.24)' : 'rgba(255,255,255,0.04)'}
            stroke={isMarcenaria ? '#F2D57E' : 'rgba(255,255,255,0.24)'}
            strokeWidth={isMarcenaria ? '2' : '1.2'}
          />
          <text
            x="743"
            y="280"
            textAnchor="middle"
            fill={isMarcenaria ? '#F8F6F0' : '#D6D3CD'}
            fontSize="10"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="700"
          >
            03. Anexo
          </text>
          <text
            x="743"
            y="296"
            textAnchor="middle"
            fill="#D4AF37"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
          >
            LOCADO
          </text>
        </g>

        {/* Nota técnica de potencial */}
        <rect
          x="472"
          y="356"
          width="312"
          height="44"
          rx="4"
          fill="rgba(212,175,55,0.06)"
          stroke="rgba(212,175,55,0.25)"
        />
        <text
          x="486"
          y="375"
          fill="#F2D57E"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          ZERO CARRY COST ATIVO
        </text>
        <text
          x="486"
          y="391"
          fill="#D6D3CD"
          fontSize="10"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Imóvel gera caixa durante projeto, aprovação ou reposicionamento.
        </text>
      </svg>
    </div>
  );
};

/**
 * Diagramas técnicos arquitetônicos limpos (SVG) substituindo fotos ilustrativas falsas
 * nas 3 Teses de Exploração do Mercado Vila.
 */
export const ThesisTechnicalDiagram: React.FC<{
  variant: 'vertical' | 'stripmall' | 'renda';
}> = ({ variant }) => {
  if (variant === 'vertical') {
    return (
      <svg
        viewBox="0 0 420 220"
        className="w-full h-auto block rounded-lg bg-[#09090C] border border-white/8"
        role="img"
        aria-label="Diagrama técnico da Tese 01: Incorporação Vertical Mista"
      >
        <rect x="0" y="0" width="420" height="220" fill="#09090C" />
        {/* Eixo do solo */}
        <line x1="24" y1="186" x2="396" y2="186" stroke="#D4AF37" strokeWidth="1.5" />
        {/* Embasamento comercial térreo */}
        <rect
          x="64"
          y="148"
          width="292"
          height="38"
          fill="rgba(212,175,55,0.16)"
          stroke="#D4AF37"
          strokeWidth="1.4"
        />
        <text
          x="210"
          y="171"
          textAnchor="middle"
          fill="#F2D57E"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          EMBASAMENTO COMERCIAL · FACHADA ATIVA AV. ANTÔNIO J. TAVARES
        </text>
        {/* Torre residencial / studios */}
        {[0, 1, 2, 3, 4].map((floor) => {
          const y = 126 - floor * 20;
          return (
            <g key={floor}>
              <rect
                x="116"
                y={y}
                width="188"
                height="20"
                fill="rgba(255,255,255,0.035)"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1"
              />
              <line
                x1="178"
                y1={y}
                x2="178"
                y2={y + 20}
                stroke="rgba(255,255,255,0.12)"
              />
              <line
                x1="242"
                y1={y}
                x2="242"
                y2={y + 20}
                stroke="rgba(255,255,255,0.12)"
              />
            </g>
          );
        })}
        {/* Cota de altura */}
        <line x1="336" y1="46" x2="336" y2="186" stroke="rgba(212,175,55,0.45)" strokeDasharray="3 3" />
        <text
          x="346"
          y="96"
          fill="#D6D3CD"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
        >
          TORRE
        </text>
        <text
          x="346"
          y="110"
          fill="#A8A29E"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          MISTA
        </text>
        <text
          x="24"
          y="26"
          fill="#A8A29E"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
        >
          ESQUEMA VOLUMÉTRICO · LOTE 900 m² · ZONEAMENTO CENTRAL
        </text>
        <text
          x="210"
          y="204"
          textAnchor="middle"
          fill="#78716C"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          DIAGRAMA TÉCNICO ILUSTRATIVO (SUJEITO AO PLANO DIRETOR VIGENTE)
        </text>
      </svg>
    );
  }

  if (variant === 'stripmall') {
    return (
      <svg
        viewBox="0 0 420 220"
        className="w-full h-auto block rounded-lg bg-[#09090C] border border-white/8"
        role="img"
        aria-label="Diagrama técnico da Tese 02: Strip Mall e Rede Âncora"
      >
        <rect x="0" y="0" width="420" height="220" fill="#09090C" />
        <text
          x="24"
          y="26"
          fill="#A8A29E"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
        >
          PLANTA ESQUEMÁTICA · STRIP MALL / REDE ÂNCORA (900 m²)
        </text>
        {/* Perímetro */}
        <rect
          x="28"
          y="40"
          width="364"
          height="148"
          fill="rgba(212,175,55,0.03)"
          stroke="#D4AF37"
          strokeDasharray="5 4"
        />
        {/* 4 módulos comerciais âncora */}
        {[
          { x: 40, w: 112, label: 'ÂNCORA', sub: 'Farmácia / Banco' },
          { x: 158, w: 72, label: 'LOJA 02', sub: 'Varejo' },
          { x: 236, w: 72, label: 'LOJA 03', sub: 'Serviços' },
          { x: 314, w: 66, label: 'LOJA 04', sub: 'Café' },
        ].map((unit) => (
          <g key={unit.label}>
            <rect
              x={unit.x}
              y="52"
              width={unit.w}
              height="68"
              fill="rgba(212,175,55,0.14)"
              stroke="#D4AF37"
              strokeWidth="1.2"
            />
            <text
              x={unit.x + unit.w / 2}
              y="84"
              textAnchor="middle"
              fill="#F8F6F0"
              fontSize="9.5"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="600"
            >
              {unit.label}
            </text>
            <text
              x={unit.x + unit.w / 2}
              y="99"
              textAnchor="middle"
              fill="#A8A29E"
              fontSize="8.5"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {unit.sub}
            </text>
          </g>
        ))}
        {/* Vagas frontais de estacionamento */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((slot) => (
          <rect
            key={slot}
            x={44 + slot * 42}
            y="136"
            width="34"
            height="42"
            fill="rgba(255,255,255,0.03)"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1"
          />
        ))}
        <text
          x="210"
          y="161"
          textAnchor="middle"
          fill="#D6D3CD"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          ESTACIONAMENTO FRONTAL · RECUO DIRETO PARA A AVENIDA
        </text>
        <text
          x="210"
          y="204"
          textAnchor="middle"
          fill="#78716C"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          ALTA VISIBILIDADE NO EIXO BANCÁRIO · FLUXO CONSTANTE O ANO TODO
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 420 220"
      className="w-full h-auto block rounded-lg bg-[#09090C] border border-white/8"
      role="img"
      aria-label="Diagrama técnico da Tese 03: Operação Comercial e Renda Patrimonial Zero Carry Cost"
    >
      <rect x="0" y="0" width="420" height="220" fill="#09090C" />
      <text
        x="24"
        y="26"
        fill="#A8A29E"
        fontSize="9.5"
        fontFamily="JetBrains Mono, monospace"
      >
        MATRIZ DE FLUXO · ZERO CARRY COST & LAND BANKING
      </text>

      {/* 3 fontes de receita conectadas ao caixa */}
      {[
        { x: 28, title: 'Mercado Térreo', detail: 'Operação ou Locação' },
        { x: 156, title: 'Casa Superior', detail: 'Moradia / Escritórios' },
        { x: 284, title: 'Marcenaria Anexa', detail: 'Contrato Ativo' },
      ].map((stream) => (
        <g key={stream.title}>
          <rect
            x={stream.x}
            y="46"
            width="108"
            height="58"
            rx="4"
            fill="rgba(255,255,255,0.04)"
            stroke="rgba(212,175,55,0.45)"
            strokeWidth="1.2"
          />
          <text
            x={stream.x + 54}
            y="72"
            textAnchor="middle"
            fill="#F8F6F0"
            fontSize="10"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="600"
          >
            {stream.title}
          </text>
          <text
            x={stream.x + 54}
            y="89"
            textAnchor="middle"
            fill="#D4AF37"
            fontSize="8.8"
            fontFamily="JetBrains Mono, monospace"
          >
            {stream.detail}
          </text>
          <line
            x1={stream.x + 54}
            y1="104"
            x2="210"
            y2="136"
            stroke="rgba(212,175,55,0.45)"
            strokeDasharray="3 3"
          />
        </g>
      ))}

      {/* Caixa consolidado */}
      <rect
        x="76"
        y="136"
        width="268"
        height="48"
        rx="5"
        fill="rgba(212,175,55,0.16)"
        stroke="#D4AF37"
        strokeWidth="1.5"
      />
      <text
        x="210"
        y="157"
        textAnchor="middle"
        fill="#F8F6F0"
        fontSize="10.5"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontWeight="700"
      >
        CARREGO COBERTO + VALORIZAÇÃO DO METRO QUADRADO
      </text>
      <text
        x="210"
        y="173"
        textAnchor="middle"
        fill="#F2D57E"
        fontSize="9"
        fontFamily="JetBrains Mono, monospace"
      >
        IPTU E MANUTENÇÃO ABSORVIDOS · PROTEÇÃO PATRIMONIAL REAL
      </text>
      <text
        x="210"
        y="204"
        textAnchor="middle"
        fill="#78716C"
        fontSize="9"
        fontFamily="JetBrains Mono, monospace"
      >
        ESTOQUE ESTRATÉGICO DE 900 m² NO CENTRO DE PENHA - SC
      </text>
    </svg>
  );
};
