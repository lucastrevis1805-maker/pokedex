const API_URL = "https://pokeapi.co/api/v2/pokemon/";

const form = document.querySelector("#search-form");
const input = document.querySelector("#pokemon-input");
const button = document.querySelector("#search-button");
const feedback = document.querySelector("#feedback");
const card = document.querySelector("#pokemon-card");

const pokemonNumber = document.querySelector("#pokemon-number");
const pokemonImage = document.querySelector("#pokemon-image");
const pokemonName = document.querySelector("#pokemon-name");
const pokemonTypes = document.querySelector("#pokemon-types");
const pokemonDescription = document.querySelector("#pokemon-description");
const pokemonHeight = document.querySelector("#pokemon-height");
const pokemonWeight = document.querySelector("#pokemon-weight");
const pokemonExperience = document.querySelector("#pokemon-experience");
const pokemonAbilities = document.querySelector("#pokemon-abilities");
const statsList = document.querySelector("#stats-list");

const statNames = {
  hp: "Vida",
  attack: "Ataque",
  defense: "Defesa",
  "special-attack": "Ataque especial",
  "special-defense": "Defesa especial",
  speed: "Velocidade"
};

const typeColors = {
  normal: "#a8a77a", fire: "#ee8130", water: "#6390f0",
  electric: "#f7d02c", grass: "#7ac74c", ice: "#96d9d6",
  fighting: "#c22e28", poison: "#a33ea1", ground: "#e2bf65",
  flying: "#a98ff3", psychic: "#f95587", bug: "#a6b91a",
  rock: "#b6a136", ghost: "#735797", dragon: "#6f35fc",
  dark: "#705746", steel: "#b7b7ce", fairy: "#d685ad"
};

function showFeedback(message, type = "") {
  feedback.textContent = message;
  feedback.className = `feedback ${type}`.trim();
}

function formatName(name) {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function renderTypes(types) {
  pokemonTypes.replaceChildren();

  types.forEach(({ type }) => {
    const tag = document.createElement("span");
    tag.className = "type";
    tag.textContent = type.name;
    tag.style.backgroundColor = typeColors[type.name] || "#8b93a5";
    pokemonTypes.append(tag);
  });
}

function renderStats(stats) {
  statsList.replaceChildren();

  stats.forEach(({ base_stat, stat }) => {
    const row = document.createElement("div");
    row.className = "stat-row";

    const name = document.createElement("span");
    name.className = "stat-name";
    name.textContent = statNames[stat.name] || stat.name;

    const track = document.createElement("div");
    track.className = "stat-track";
    track.setAttribute("aria-label", `${name.textContent}: ${base_stat}`);

    const fill = document.createElement("div");
    fill.className = "stat-fill";
    fill.style.width = `${Math.min((base_stat / 180) * 100, 100)}%`;
    track.append(fill);

    const value = document.createElement("strong");
    value.className = "stat-value";
    value.textContent = base_stat;

    row.append(name, track, value);
    statsList.append(row);
  });
}

async function getPokemonDescription(speciesUrl) {
  try {
    const response = await fetch(speciesUrl);
    if (!response.ok) return "Não foi possível carregar a descrição deste Pokémon.";

    const species = await response.json();
    const entry = species.flavor_text_entries.find(
      item => item.language.name === "pt"
    ) || species.flavor_text_entries.find(
      item => item.language.name === "en"
    );

    return entry
      ? entry.flavor_text.replace(/[\n\f]/g, " ").replace(/\s+/g, " ")
      : "Descrição não disponível para este Pokémon.";
  } catch {
    return "Descrição não disponível no momento.";
  }
}

async function searchPokemon(query) {
  const pokemon = query.trim().toLowerCase();

  if (!pokemon) {
    showFeedback("Digite o nome ou número de um Pokémon.", "error");
    return;
  }

  button.disabled = true;
  button.querySelector(".button-label").textContent = "Buscando...";
  card.hidden = true;
  showFeedback("Consultando a PokéAPI...", "loading");

  try {
    // O fetch consulta a API e recebe os dados do Pokémon em JSON.
    const response = await fetch(`${API_URL}${encodeURIComponent(pokemon)}`);

    if (response.status === 404) {
      throw new Error("Pokémon não encontrado. Confira o nome ou número digitado.");
    }

    if (!response.ok) {
      throw new Error("Não foi possível consultar a PokéAPI. Tente novamente.");
    }

    const data = await response.json();

    pokemonNumber.textContent = `#${String(data.id).padStart(3, "0")}`;
    pokemonImage.src =
      data.sprites.other?.["official-artwork"]?.front_default ||
      data.sprites.front_default ||
      "";
    pokemonImage.alt = `Imagem de ${formatName(data.name)}`;
    pokemonName.textContent = formatName(data.name);
    pokemonHeight.textContent = `${(data.height / 10).toFixed(1)} m`;
    pokemonWeight.textContent = `${(data.weight / 10).toFixed(1)} kg`;
    pokemonExperience.textContent = data.base_experience ?? "Não disponível";
    pokemonAbilities.textContent = data.abilities
      .map(item => item.ability.name.replace("-", " "))
      .join(", ");

    renderTypes(data.types);
    renderStats(data.stats);

    const description = await getPokemonDescription(data.species.url);
    pokemonDescription.textContent = description;

    card.hidden = false;
    showFeedback(`${formatName(data.name)} encontrado com sucesso!`);
  } catch (error) {
    showFeedback(error.message || "Ocorreu um erro inesperado.", "error");
  } finally {
    button.disabled = false;
    button.querySelector(".button-label").textContent = "Buscar Pokémon";
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  searchPokemon(input.value);
});

input.addEventListener("input", () => {
  if (feedback.classList.contains("error")) {
    showFeedback("Digite o nome ou número de um Pokémon para começar.");
  }
});
