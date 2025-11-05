import React, { useState, useEffect } from "react";
import axios from "axios";
import { Container, Row, Col, Card, Form, Spinner } from "react-bootstrap";

function PokemonSearch() {
  const [search, setSearch] = useState("");
  const [pokemonList, setPokemonList] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState("");
  const [filterWeight, setFilterWeight] = useState("");
  const [filterHeight, setFilterHeight] = useState("");

  // 🔹 Carga inicial de datos
  useEffect(() => {
    setLoading(true);
    axios
      .get("https://pokeapi.co/api/v2/pokemon?limit=200")
      .then(async (response) => {
        const results = response.data.results;

        const pokemonData = await Promise.all(
          results.map(async (p) => {
            const res = await axios.get(p.url);
            return {
              name: res.data.name,
              weight: res.data.weight / 10, 
              height: res.data.height / 10, 
              types: res.data.types.map((t) => t.type.name),
              image: res.data.sprites.front_default,
            };
          })
        );

        const sorted = pokemonData.sort((a, b) =>
          a.name.localeCompare(b.name)
        );

        setPokemonList(sorted);
        setFilteredList(sorted);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error al obtener Pokémon:", error);
        setLoading(false);
      });
  }, []);

  // 🔹 Filtros dinámicos
  useEffect(() => {
    let results = pokemonList.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase())
    );

    if (filterType) {
      results = results.filter((p) => p.types.includes(filterType));
    }

    if (filterWeight) {
      results = results.filter((p) => p.weight <= parseFloat(filterWeight));
    }

    if (filterHeight) {
      results = results.filter((p) => p.height <= parseFloat(filterHeight));
    }

    // 🔹 Ordenar nuevamente
    results.sort((a, b) => a.name.localeCompare(b.name));
    setFilteredList(results);
  }, [search, filterType, filterWeight, filterHeight, pokemonList]);

  return (
    <Container className="mt-4">
      <h1 className="text-center mb-4 text-primary">Buscador de Pokémon</h1>

      {/* 🔹 Barra de búsqueda y filtros */}
      <Row className="mb-3">
        <Col md={3}>
          <Form.Control
            type="text"
            placeholder="Buscar Pokémon..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Col>

        <Col md={3}>
          <Form.Select onChange={(e) => setFilterType(e.target.value)}>
            <option value="">Filtrar por tipo</option>
            <option value="grass">Grass</option>
            <option value="fire">Fire</option>
            <option value="water">Water</option>
            <option value="electric">Electric</option>
            <option value="bug">Bug</option>
            <option value="normal">Normal</option>
          </Form.Select>
        </Col>

        <Col md={3}>
          <Form.Control
            type="number"
            placeholder="Peso máximo (kg)"
            onChange={(e) => setFilterWeight(e.target.value)}
          />
        </Col>

        <Col md={3}>
          <Form.Control
            type="number"
            placeholder="Altura máxima (m)"
            onChange={(e) => setFilterHeight(e.target.value)}
          />
        </Col>
      </Row>

      {/* 🔹 Resultados */}
      {loading ? (
        <div className="text-center mt-5">
          <Spinner animation="border" variant="primary" />
          <p>Cargando Pokémon...</p>
        </div>
      ) : (
        <Row>
          {filteredList.length > 0 ? (
            filteredList.map((pokemon, index) => (
              <Col key={index} xs={12} sm={6} md={4} lg={3} className="mb-4">
                <Card className="shadow-sm border-0 text-center">
                  <Card.Img
                    variant="top"
                    src={pokemon.image}
                    alt={pokemon.name}
                    className="mx-auto mt-2"
                    style={{ width: "100px", height: "100px" }}
                  />
                  <Card.Body>
                    <Card.Title className="text-capitalize">
                      {pokemon.name}
                    </Card.Title>
                    <Card.Text>
                      <strong>Peso:</strong> {pokemon.weight} kg
                      <br />
                      <strong>Altura:</strong> {pokemon.height} m
                      <br />
                      <strong>Tipo:</strong> {pokemon.types.join(", ")}
                    </Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            ))
          ) : (
            <p className="text-center mt-4">No se encontraron resultados.</p>
          )}
        </Row>
      )}
    </Container>
  );
}

export default PokemonSearch;
