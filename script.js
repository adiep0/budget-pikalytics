async function handleFormSubmit(event) {
    event.preventDefault();
    var inputElement = document.getElementById("userInput");
    var userInput = inputElement.value.toLowerCase();
    try {
        var data = await fetchData(userInput);
    } catch (error) {
        console.error("shit data", error.message);
    }
    console.log(data);
    const nameHeader = document.getElementById("nameHeader");
    const rankHeader = document.getElementById("rankHeader");
    const usageHeader = document.getElementById("usageHeader");
    const winrateHeader = document.getElementById("winrateHeader");
    nameHeader.textContent = data.name;
    rankHeader.textContent = "Usage Ranking: #" + data.ranking + " (" + data.usage + "%)";
    try{
    winrateHeader.textContent = "Win Rate: " + data.winrate + "%"
    }catch(error){
        console.error("a lot", error.message)
    }
    const moveTable = document.getElementById("moveTable");
    const itemTable = document.getElementById("itemTable");
    const teammateTable = document.getElementById("teammateTable");
    const abilities = document.getElementById("abilities");
    const natureTable = document.getElementById("natureTable");
    const evTable = document.getElementById("evTable");
    abilities.textContent = "";
    for (var i = 0; i < 5; i++) {
        for (var i1 = 0; i1 < 10; i1++) {
            if (i == 0) {
                moveTable.rows[i1 + 1].cells[0].textContent =
                    data.moves[i1].name;
                moveTable.rows[i1 + 1].cells[1].textContent =
                    data.moves[i1].percentage;
            }
            if (i == 1 && data.items[i1].name != undefined) {
                itemTable.rows[i1 + 1].cells[0].textContent =
                    data.items[i1].name;
                itemTable.rows[i1 + 1].cells[1].textContent =
                    data.items[i1].percentage;
            }
            if (i == 2) {
                teammateTable.rows[i1 + 1].cells[0].textContent =
                    data.teammates[i1].name;
                teammateTable.rows[i1 + 1].cells[1].textContent =
                    data.teammates[i1].rank;
            }
            if (i == 3) {
                if (i1 < data.natures.length) {
                    natureTable.rows[i1 + 1].cells[0].textContent =
                        data.natures[i1].name;
                    natureTable.rows[i1 + 1].cells[1].textContent =
                        data.natures[i1].raise;
                    natureTable.rows[i1 + 1].cells[2].textContent =
                        data.natures[i1].lower;
                    natureTable.rows[i1 + 1].cells[3].textContent =
                        data.natures[i1].percentage;
                }
            }
            if (i == 4) {
                evTable.rows[i1 + 1].cells[0].textContent = data.evs[i1].percentage;
                evTable.rows[i1 + 1].cells[1].textContent = data.evs[i1].hp;
                evTable.rows[i1 + 1].cells[2].textContent = data.evs[i1].atk;
                evTable.rows[i1 + 1].cells[3].textContent = data.evs[i1].def;
                evTable.rows[i1 + 1].cells[4].textContent = data.evs[i1].spAtk;
                evTable.rows[i1 + 1].cells[5].textContent = data.evs[i1].spDef;
                evTable.rows[i1 + 1].cells[6].textContent = data.evs[i1].spd;
            }
            
        }
    }
    for (var i = 0; i < data.abilities.length; i++) {
        var comma = "";
        if (
            (i == 0 && data.abilities.length == 2) ||
            ((i == 0 || i == 1) && data.abilities.length == 3)
        ) {
            comma = ", ";
        }
        abilities.textContent +=
            data.abilities[i].name +
            ": " +
            data.abilities[i].percentage +
            comma;
    }
    renderStatBars(data.baseStats.list());
    document.querySelectorAll(".daTables").forEach((element) => {
        element.style.display = "";
    });
    const statBars = document.getElementById("statBars");
    statBars.style.display = "";
    const rankTable = document.getElementById("rankTable");
    rankTable.style.display = "none";
    const megaTable = document.getElementById("megaRankTable");
    megaTable.style.display = "none";
}
async function fetchData(pkmn) {
    try{
    if (pkmn == "tatsugiri-p") {
        pkmn = "tatsugiri-droopy";
    } else if (pkmn == "tatsugiri-y") {
        pkmn = "tatsugiri-stretchy";
    } else if (pkmn == "tatsugiri-o") {
        pkmn = "tatsugiri";
    }
    const response = await fetch(
        `https://championsbattledata.com/api/battle/doubles/${pkmn}`
    );
    if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data = await response.json();
    const showdownFetch = await fetch("https://www.pikalytics.com/api/l/2026-05/gen9championsvgc2026regmd-1760");
    const showdownPercentage = await showdownFetch.json();
    var name;
    var moves = [];
    var items = [];
    var teammates = [];
    var natures = [];
    var evs = [];
    var abilities = [];
    var rank;
    var usage;
    var winrate;
    console.log(data);
    for (i = 0; i < data.rows.length; i++) {
        if (data.rows[i].category == "move") {
            moves.push({
                name: data.rows[i].name,
                percentage: data.rows[i].percentage,
            });
        }
        if (data.rows[i].category == "held_item") {
            items.push({
                name: data.rows[i].name,
                percentage: data.rows[i].percentage,
            });
        }
        if (data.rows[i].category == "teammate") {
            teammates.push({
                name: data.rows[i].name,
                rank: data.rows[i].rank,
            });
        }
        if (data.rows[i].category == "stat_alignment") {
            if (data.rows[i].raise == "") {
                natures.push({
                    name: data.rows[i].name,
                    raise: "Neutral",
                    lower: "Nature",
                    percentage: data.rows[i].percentage,
                });
            } else {
                natures.push({
                    name: data.rows[i].name,
                    raise: data.rows[i].stat_up,
                    lower: data.rows[i].stat_down,
                    percentage: data.rows[i].percentage,
                });
            }
        }
        if (data.rows[i].category == "stat_points") {
            evs.push({
                hp: data.rows[i].hp_points,
                atk: data.rows[i].attack_points,
                def: data.rows[i].defense_points,
                spAtk: data.rows[i].sp_atk_points,
                spDef: data.rows[i].sp_def_points,
                spd: data.rows[i].speed_points,
                percentage: data.rows[i].percentage,
            });
        }
    }
    for (var i = 0; i < data.rows.length; i++) {
        if (data.rows[i].category == "ability") {
            abilities.push({
                name: data.rows[i].name,
                percentage: data.rows[i].percentage,
            });
        }
    }
    for(var i = 0; i < showdownPercentage.length; i++){
        if(showdownPercentage[i].name.toLowerCase() == pkmn){
            name = showdownPercentage[i].name;
            rank = showdownPercentage[i].ingameRank;
            usage = showdownPercentage[i].percent;
            winrate = showdownPercentage[i].winPercent;
        }
    }
    var pkmn1 = pkmn;
    if (pkmn == "tatsugiri") {
        pkmn1 = "tatsugiri-curly";
    }
    const response1 = await fetch(`https://pokeapi.co/api/v2/pokemon/${pkmn1}`);
    // Check if the response was successful (status 200)
    if (!response1.ok) {
        throw new Error(`Pokémon "${pkmn1}" not e.`);
    }
    const data1 = await response1.json();
    var baseStats = new BaseStats(
        data1.stats[0].base_stat,
        data1.stats[1].base_stat,
        data1.stats[2].base_stat,
        data1.stats[3].base_stat,
        data1.stats[4].base_stat,
        data1.stats[5].base_stat
    );
    var pokemon = new Pokemon(
        name,
        moves,
        items,
        teammates,
        natures,
        evs,
        abilities,
        rank,
        usage,
        winrate,
        baseStats
    );
    const image = document.getElementById("sprite");
    var url = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-ix/champions/${data1.id}.webp`;
    image.src = url;
    return pokemon;
    }catch(error){
        console.error("Bad everything", error.message)
    }
}
async function renderRankTable() {
  const response = await fetch("https://www.pikalytics.com/api/l/2026-05/gen9championsvgc2026regmd-1760");
  if (!response.ok) {
    throw new Error("Showdown data errored.");
  }
  const data = await response.json();

  try {
    const tbody = document.querySelector("#rankTable tbody");
    tbody.innerHTML = "";
    const result = [];
    for (let i = 0; i < data.length; i++) {
      if (data[i].ingameRank != undefined) {
        result.push({
          name: data[i].name,
          usage: data[i].percent,
          winRate: data[i].winPercent,
          ingame: data[i].ingameRank,
        });
      }
    }
    result.forEach((item) => {
      const row = tbody.insertRow();
      row.insertCell().textContent = item.name;
      row.insertCell().textContent = item.usage + "%";
      row.insertCell().textContent = item.winRate + "%";
      row.insertCell().textContent = "#" + item.ingame;
    });
  } catch (error) {
    console.error("normalTables", error.message);
  }

  const megaResponse = await fetch("https://pokeapi.co/api/v2/item-category/44");
  if (!megaResponse.ok) {
    throw new Error("Mega stone data errored");
  }
  const stones = await megaResponse.json();
  const megaUsage = [];

  try {
    // Group Mega Stones by unique Pokémon to avoid duplicate fetches/rows
    const pokemonStonesMap = new Map();

    for (let i = 0; i < stones.items.length; i++) {
      const stoneName = stones.items[i].name;
      const monCut =
        stoneName.slice(-2, -1) === "-"
          ? stoneName.slice(0, stoneName.length - 7)
          : stoneName.slice(0, stoneName.length - 5);

      for (let i1 = 0; i1 < data.length; i1++) {
        if (
          data[i1].name.toLowerCase().startsWith(monCut) &&
          data[i1].name !== "Meowstic-M"
        ) {
          const pkmnName = data[i1].name;
          if (!pokemonStonesMap.has(pkmnName)) {
            pokemonStonesMap.set(pkmnName, []);
          }
          pokemonStonesMap.get(pkmnName).push(stoneName);
        }
      }
    }

    const entries = Array.from(pokemonStonesMap.entries());
    const MAX_PARALLEL_REQUESTS = 5;

    // Process requests in batches of 5
    for (let i = 0; i < entries.length; i += MAX_PARALLEL_REQUESTS) {
      const batch = entries.slice(i, i + MAX_PARALLEL_REQUESTS);

      await Promise.all(
        batch.map(async ([pkmnName, stonesForMon]) => {
          try {
            const res = await fetch(
              `https://championsbattledata.com/api/battle/doubles/${pkmnName.toLowerCase()}`
            );
            if (!res.ok) return;
            const json = await res.json();

            const monData = data.find((d) => d.name === pkmnName);
            const baseUsage = monData ? Number(monData.percent) : 0;

            for (const row of json.rows) {
              if (row.category !== "held_item") continue;
              const formattedItem = row.name.toLowerCase().replace(/\s+/g, "-");

              if (stonesForMon.includes(formattedItem)) {
                const append =
                  formattedItem.slice(-2, -1) === "-"
                    ? " " + formattedItem.slice(-1).toUpperCase()
                    : "";
                const calculatedUsage =
                  Math.round((row.percentage_value / 100) * (baseUsage / 100) * 1000000) / 10000;

                megaUsage.push({
                  name: "Mega " + pkmnName + append,
                  usage: calculatedUsage,
                });
              }
            }
          } catch (err) {
            console.error(`Error fetching ${pkmnName}:`, err);
          }
        })
      );
    }
  } catch (error) {
    console.error("Mega tables", error.message);
  }

  megaUsage.sort((x, y) => y.usage - x.usage);
  const tbody = document.querySelector("#megaRankTable tbody");
  tbody.innerHTML = "";
  megaUsage.forEach((item) => {
    const row = tbody.insertRow();
    row.insertCell().textContent = item.name;
    row.insertCell().textContent = item.usage + "%";
  });
}


function renderStatBars(statValues) {
    const statBars = document.getElementById("statBars");
    const statNames = [
        "HP",
        "Attack",
        "Defense",
        "Sp. Atk",
        "Sp. Def",
        "Speed",
    ];
    const maxStatValue = 255;
    const statRows = statNames
        .map((name, index) => {
            const value = Number(statValues[index]) || 0;
            const widthPercent = Math.min(
                Math.max((value / maxStatValue) * 100, 0),
                100
            );
            const color = getStatBarColor(value);
            const minimum = index === 0 ? minHP(value) : minStat(value);
            const maximum = index === 0 ? maxHP(value) : maxStat(value);
            return `
      <div class="stat-row">
        <span class="stat-label">${name}</span>
        <span class="stat-value">${value}</span>
        <div class="bar-background" role="progressbar" aria-label="${name}"
             aria-valuemin="0" aria-valuemax="${maxStatValue}" aria-valuenow="${value}">
          <div class="bar-fill" style="width: ${widthPercent}%; background-color: ${color};"></div>
        </div>
        <span class="stat-range" aria-label="${name} minimum ${minimum}">${minimum}</span>
        <span class="stat-range" aria-label="${name} maximum ${maximum}">${maximum}</span>
      </div>
    `;
        })
        .join("");
    const bst = Number.isFinite(Number(statValues[6]))
        ? Number(statValues[6])
        : statValues
              .slice(0, 6)
              .reduce((total, value) => total + (Number(value) || 0), 0);
    statBars.innerHTML = `<div class="stat-row stat-range-header" aria-hidden="true">
      <span></span>
      <span></span>
      <span></span>
      <span>Min</span>
      <span>Max</span>
    </div>
    ${statRows}
    <div class="stat-row stat-total">
      <span class="stat-label">BST</span>
      <span class="stat-value">${bst}</span>
      <span aria-hidden="true"></span>
    </div>`;
}
function minHP(baseStat) {
    return baseStat + 31 + 60;
}
function maxHP(baseStat) {
    return baseStat + 31 + 33 + 60;
}
function minStat(baseStat) {
    return Math.floor((baseStat + 31 + 5) * 0.9);
}
function maxStat(baseStat) {
    return Math.floor((baseStat + 31 + 33 + 5) * 1.1);
}
function getStatBarColor(value) {
    if (value < 60) return "#f34444";
    if (value < 90) return "#ffdd57";
    if (value < 120) return "#a0e515";
    if (value < 150) return "#23cd5e";
    return "#00c2b8";
}
class Pokemon {
    constructor(
        name,
        moves,
        items,
        teammates,
        natures,
        evs,
        abilities,
        ranking,
        usage,
        winrate,
        baseStats
    ) {
        this.name = name;
        this.moves = moves;
        this.items = items;
        this.teammates = teammates;
        this.natures = natures;
        this.evs = evs;
        this.abilities = abilities;
        this.ranking = ranking;
        this.usage = usage;
        this.winrate = winrate;
        this.baseStats = baseStats;
    }
}
class BaseStats {
    constructor(hp, atk, def, spAtk, spDef, spd) {
        this.hp = hp;
        this.atk = atk;
        this.def = def;
        this.spAtk = spAtk;
        this.spDef = spDef;
        this.spd = spd;
        this.BST = hp + atk + def + spAtk + spDef + spd;
    }
    names() {
        return ["hp", "atk", "def", "spAtk", "spDef", "spd", "BST"];
    }
    list() {
        return [
            this.hp,
            this.atk,
            this.def,
            this.spAtk,
            this.spDef,
            this.spd,
            this.BST,
        ];
    }
}
