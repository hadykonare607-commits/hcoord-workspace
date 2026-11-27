import { Component } from "react"

// Garde-fou : en cas d'erreur inattendue, on affiche un écran lisible au lieu
// d'une page blanche (par exemple si une traduction automatique du navigateur
// modifie le DOM sous React).
export default class ErreurApp extends Component {
  constructor(props) {
    super(props)
    this.state = { erreur: null }
  }

  static getDerivedStateFromError(erreur) {
    return { erreur }
  }

  componentDidCatch(erreur, infos) {
    console.error("Erreur inattendue dans l'application :", erreur, infos)
  }

  render() {
    if (!this.state.erreur) return this.props.children

    return (
      <main className="auth-screen">
        <section className="auth-card" role="alert">
          <div className="brand-mark auth-logo">HC</div>
          <p className="eyebrow">ERREUR INATTENDUE</p>
          <h1>L'application a rencontré un problème</h1>
          <p className="auth-description">
            Recharge la page pour reprendre. Si le problème se répète, désactive
            la traduction automatique du navigateur sur cette page.
          </p>
          <button
            type="button"
            className="primary-button auth-submit"
            onClick={() => window.location.reload()}
          >
            Recharger l'application
          </button>
          <p className="auth-footnote" style={{ overflowWrap: "anywhere" }}>
            {this.state.erreur?.message || String(this.state.erreur)}
          </p>
        </section>
      </main>
    )
  }
}
