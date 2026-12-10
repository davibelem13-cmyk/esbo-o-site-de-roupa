/* Conversão do catálogo da loja para o formato da Shopify (CSV de importação de produtos).
   Usado pelo painel (botão "Exportar para Shopify") e por ferramentas/catalogo.mjs.
   Colunas do modelo atual da Shopify: help.shopify.com/manual/products/import-export/using-csv
   Cada produto vira: 1 linha por variante (Cor x Tamanho) + 1 linha por foto extra. */
(function (raiz) {
  "use strict";
  var CABECALHO = ["Title", "URL handle", "Description", "Vendor", "Product category", "Type", "Tags",
    "Published on online store", "Status", "SKU", "Barcodes", "Option1 name", "Option1 value",
    "Option2 name", "Option2 value", "Price", "Compare-at price", "Cost per item", "Charge tax",
    "Inventory tracker", "Inventory quantity", "Continue selling when out of stock",
    "Weight value (grams)", "Weight unit for display", "Requires shipping", "Fulfillment service",
    "Product image URL", "Image position", "Image alt text", "Variant image URL", "SEO title", "SEO description"];
  var OCASIOES = ["trabalho", "festas", "casuais", "noite", "especiais"];
  var STATUS = { ativo: "active", rascunho: "draft", arquivado: "archived" };

  function slug(s) {
    return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function abs(u, site) {
    if (!u) return "";
    return /^https?:\/\//.test(u) ? u : String(site || "").replace(/\/?$/, "/") + String(u).replace(/^\.?\//, "");
  }
  function dinheiro(v) { return v == null || v === "" ? "" : Number(v).toFixed(2); }

  /* Tags que o site entende de volta quando ler da Shopify:
     categorias extras (slug), "ocasiao-<nome>", "destaque", "novidade". */
  function tagsShopify(p) {
    var t = (p.tags || []).map(slug);
    if (p.ocasiao != null && OCASIOES[p.ocasiao]) t.push("ocasiao-" + OCASIOES[p.ocasiao]);
    if (p.destaque) t.push("destaque");
    if (p.novidade) t.push("novidade");
    t.push("grade-" + (p.grade || "roupa"));
    return t.filter(function (x, i) { return x && t.indexOf(x) === i; }).join(", ");
  }

  /* produtos: [{handle, titulo, descricao, fornecedor, categoria, tags, ocasiao, destaque, novidade,
                 preco, preco_antigo, custo, peso_gramas, grade, fotos, status,
                 variantes:[{cor, tamanho, sku, codigo_barras, preco, estoque, foto_idx, ativo}]}] */
  function linhasShopify(produtos, site) {
    var out = [];
    produtos.forEach(function (p) {
      var fotos = (p.fotos || []).map(function (f) { return abs(f, site); });
      var vs = (p.variantes || []).filter(function (v) { return v.ativo !== false; });
      if (!vs.length) vs = [{ cor: "", tamanho: "", estoque: 0 }];
      var temCor = vs.some(function (v) { return v.cor; }), temTam = vs.some(function (v) { return v.tamanho; });
      vs.forEach(function (v, i) {
        var l = {};
        l["URL handle"] = p.handle;
        if (i === 0) {
          l["Title"] = p.titulo;
          l["Description"] = p.descricao ? "<p>" + esc(p.descricao).replace(/\n+/g, "</p><p>") + "</p>" : "";
          l["Vendor"] = p.fornecedor || "";
          l["Type"] = p.categoria || "";
          l["Tags"] = tagsShopify(p);
          l["Published on online store"] = p.status === "ativo" ? "true" : "false";
          l["Status"] = STATUS[p.status] || "active";
          l["SEO title"] = p.titulo;
          l["SEO description"] = String(p.descricao || "").slice(0, 320);
        }
        if (temCor) { if (i === 0) l["Option1 name"] = "Cor"; l["Option1 value"] = v.cor || "Única"; }
        if (temTam) {
          if (i === 0) l[temCor ? "Option2 name" : "Option1 name"] = "Tamanho";
          l[temCor ? "Option2 value" : "Option1 value"] = v.tamanho || "Único";
        }
        l["SKU"] = v.sku || "";
        l["Barcodes"] = v.codigo_barras || "";
        l["Price"] = dinheiro(v.preco != null ? v.preco : p.preco);
        l["Compare-at price"] = dinheiro(p.preco_antigo);
        l["Cost per item"] = dinheiro(p.custo);
        l["Charge tax"] = "false";
        l["Inventory tracker"] = "shopify";
        l["Inventory quantity"] = String(Math.max(0, v.estoque | 0));
        l["Continue selling when out of stock"] = "deny";
        l["Weight value (grams)"] = p.peso_gramas != null ? String(p.peso_gramas) : "";
        l["Weight unit for display"] = "g";
        l["Requires shipping"] = "true";
        l["Fulfillment service"] = "manual";
        if (fotos[i]) { l["Product image URL"] = fotos[i]; l["Image position"] = String(i + 1); l["Image alt text"] = p.titulo; }
        if (v.foto_idx != null && fotos[v.foto_idx]) l["Variant image URL"] = fotos[v.foto_idx];
        out.push(CABECALHO.map(function (c) { return l[c] || ""; }));
      });
      for (var k = vs.length; k < fotos.length; k++) {
        var x = {};
        x["URL handle"] = p.handle; x["Product image URL"] = fotos[k]; x["Image position"] = String(k + 1); x["Image alt text"] = p.titulo;
        out.push(CABECALHO.map(function (c) { return x[c] || ""; }));
      }
    });
    return out;
  }

  function csv(produtos, site) {
    return "﻿" + [CABECALHO].concat(linhasShopify(produtos, site)).map(function (l) {
      return l.map(function (c) {
        c = c == null ? "" : String(c);
        if (/^[=+\-@\t\r]/.test(c) && !/^-?\d/.test(c)) c = "'" + c; /* evita fórmula ao abrir no Excel */
        return /[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
      }).join(",");
    }).join("\r\n") + "\r\n";
  }

  var api = { CABECALHO: CABECALHO, OCASIOES: OCASIOES, slug: slug, tagsShopify: tagsShopify, linhasShopify: linhasShopify, csv: csv };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.ShopifyCSV = api;
})(typeof window !== "undefined" ? window : this);
