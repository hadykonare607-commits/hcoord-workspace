import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

function InfoNonConnectee({ children }) {
  return <p className="chart-empty">{children}</p>
}

export function GraphiqueVentes() {
  return (
    <article className="chart-card">
      <div className="chart-card-header">
        <div>
          <h3>Évolution des ventes</h3>
          <p>Chiffre d’affaires mensuel</p>
        </div>
        <span className="chart-period">6 mois</span>
      </div>
      <InfoNonConnectee>Non connecté à Supabase : aucune table de ventes n’a été vérifiée.</InfoNonConnectee>
    </article>
  )
}

export function GraphiqueCommandes() {
  return (
    <article className="chart-card">
      <div className="chart-card-header">
        <div>
          <h3>État des commandes</h3>
          <p>Répartition par statut</p>
        </div>
      </div>
      <InfoNonConnectee>Non connecté à Supabase : aucune table de commandes n’a été vérifiée.</InfoNonConnectee>
    </article>
  )
}

export function GraphiqueProduitsBoutiques({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="chart-empty">
        <p>Aucune boutique à comparer pour le moment.</p>
      </div>
    )
  }

  return (
    <div className="chart-card">
      <h3>Produits par boutique</h3>
      <p>Comparaison du nombre de produits enregistrés</p>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#33333D" />
          <XAxis dataKey="nom" stroke="#A9A3AD" />
          <YAxis allowDecimals={false} stroke="#A9A3AD" />
          <Tooltip />
          <Legend />
          <Bar dataKey="total" name="Nombre de produits" fill="#D81B60" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
