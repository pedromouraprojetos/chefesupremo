import Head from 'next/head'
import Link from 'next/link'
import Image from 'next/image'

export default function Home() {
  return (
    <>
      <Head>
        <title>Missão Calendário</title>
        <meta name="description" content="Os escuteiros receberam uma missão secreta do Chefe Supremo do Tempo!" />
      </Head>

      {/* Hero Section com fundo temático */}
      <section className="relative bg-gradient-to-br from-yellow-300 to-orange-500 text-white text-center py-24 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[url('/images/fundo-tempo.png')] bg-cover bg-center opacity-20 z-0" />
        <div className="relative z-10">
          <h1 className="text-6xl font-bold mb-4 animate-fade-in">🕰️ Missão Calendário</h1>
          <p className="text-2xl italic mb-6">O Tempo Está em Perigo. Só os Escuteiros o Podem Salvar.</p>
          <p className="max-w-3xl mx-auto text-lg leading-relaxed">
            O Chefe Supremo do Tempo lançou um alerta: os calendários mágicos que mantêm o mundo organizado estão a desaparecer!
            Só os escuteiros podem restaurar o ritmo do tempo — vendendo calendários, cumprindo desafios e espalhando esperança.
          </p>
          <Link href="/register">
            <button className="mt-8 bg-white text-orange-600 font-semibold px-6 py-3 rounded-full shadow hover:bg-gray-100 transition">
              ✨ Aceitar Missão
            </button>
          </Link>
        </div>
      </section>

      {/* Secção 1 – O que é a Missão Calendário */}
      <section className="bg-white py-20 px-8 text-gray-800">
        <h2 className="text-4xl font-bold text-center mb-12">🎯 O que é a Missão?</h2>
        <div className="max-w-4xl mx-auto text-lg leading-relaxed space-y-6">
          <p>
            Cada equipa de escuteiros recebe <strong>200 calendários mágicos</strong> e um mapa cheio de desafios.
            A missão? Espalhá-los pelas aldeias, praças e ruas — restaurando o tempo e colecionando sorrisos.
          </p>
          <p>
            A cada venda, ganham pontos, desbloqueiam níveis e enfrentam mini-jogos que testam a criatividade, a coragem e o espírito de equipa.
            No final, vence quem tiver mais pontos... ou quem cumprir mais missões!
          </p>
          <div className="relative w-full max-w-md h-64 mx-auto">
            <Image
              src="/images/escuteiros-missao.png"
              alt="Escuteiros em missão"
              fill
              className="object-contain rounded-xl shadow-lg"
              priority
            />
          </div>
        </div>
      </section>

      {/* Secção 2 – Como funciona */}
      <section className="bg-white py-20 px-8">
        <h2 className="text-4xl font-bold text-center mb-12 text-gray-900">🧩 Como Funciona</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto text-center">
          <div className="bg-orange-100 p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="text-4xl mb-4 text-orange-600">📦</div>
            <p className="text-lg font-medium text-gray-800">Cada calendário vendido vale <strong>1 ponto</strong>.</p>
          </div>
          <div className="bg-yellow-100 p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="text-4xl mb-4 text-yellow-600">📈</div>
            <p className="text-lg font-medium text-gray-800">Subida de nível ao atingir metas de vendas.</p>
          </div>
          <div className="bg-green-100 p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="text-4xl mb-4 text-green-600">🧠</div>
            <p className="text-lg font-medium text-gray-800">Desafios criativos, missões de boa ação e jogos de equipa.</p>
          </div>
          <div className="bg-blue-100 p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="text-4xl mb-4 text-blue-600">🏕️</div>
            <p className="text-lg font-medium text-gray-800">Vence quem tiver mais pontos!</p>
          </div>
        </div>
        <p className="text-center italic mt-12 text-xl text-purple-700">💬 “Porque o tempo passa, mas as boas ações ficam.”</p>
      </section>

      {/* Secção 3 – O Imaginário */}
      <section className="bg-blue-50 py-20 px-8 text-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/images/rodape-calendario.png')] bg-repeat-x opacity-10 z-0" />
        <div className="relative z-10 max-w-4xl mx-auto text-lg leading-relaxed space-y-6">
          <h2 className="text-4xl font-bold text-center mb-12">🧭 O Imaginário</h2>
          <p>
            Os escuteiros receberam uma missão secreta do Chefe Supremo do Tempo: espalhar os calendários mágicos que mantêm o mundo organizado!
          </p>
          <p>
            Para isso, precisam conquistar aliados, cumprir desafios e provar o seu valor. Cada venda representa uma peça do tempo recolocada no seu lugar.
          </p>
          <p className="text-center text-xl font-semibold">
            ✨ Esta é a Missão Calendário — uma jornada de tempo, serviço e união.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-6 text-center">
        <p>© 2025 Missão Calendário. Criado com espírito escutista.</p>
      </footer>
    </>
  )
}
