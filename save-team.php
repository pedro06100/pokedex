<?php
// Étape 7 : POST save-team.php (le formulaire « Enregistrer l'équipe ») enregistre l'équipe, puis redirige.
// Niveaux : ★ facile, ★★ moyen. Fais les TODO dans l'ordre de leurs numéros (les TODO 3 et 4 sont dans my-teams.php).

require __DIR__ . '/src/db.php';
require __DIR__ . '/src/team.php';

session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.html');
    exit;
}

$team = getTeam();

// TODO 1 ★ À toi de jouer. Pourquoi, découpage et indices : page de l'étape 7, section « TODO 1 ».
//   - le nom de l'équipe : $_POST['name'], sans les espaces autour ;
//   - si ce nom est vide ou fait plus de 40 caractères, ou si l'équipe est vide :
//     redirige vers my-teams.php?error=1, puis arrête le script.
$name = trim($_POST['name'] ?? '');
if ($name === '' || mb_strlen($name) > 40 || count($team) === 0) {
    header('Location: my-teams.php?error=1');
    exit;
}

// TODO 2 ★★ À toi de jouer. Pourquoi, découpage et indices : page de l'étape 7, section « TODO 2 ».
//   - avec des requêtes préparées : un INSERT dans team, puis un INSERT dans team_member par Pokémon
//     (team_id, pokemon_id et position, de 1 à 6) ;
//   - puis redirige vers my-teams.php?saved=<l'id de la nouvelle équipe>.
$db = getDb();
$stmt = $db->prepare('INSERT INTO team (name) VALUES (?)');
$stmt->execute([$name]);
$teamId = (int) $db->lastInsertId();
$stmt = $db->prepare('INSERT INTO team_member (team_id, pokemon_id, position) VALUES (?, ?, ?)');
foreach ($team as $index => $pokemonId) {
        $stmt->execute([$teamId, $pokemonId, $index + 1]);
}
header('Location: my-teams.php?saved=' . $teamId);
exit;