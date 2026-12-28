# The bicycle shop and the repair company

General bicycles sells bikes. Get Race repairs them. Both companies serve the same people, and each helps the other find customers.

To explore the [completed example](bicycles_complete.abstract), open [Origami 1.0.0](../../tools/origami/origami_1.0.0.html) in your browser, click **Open** and select the file. On GitHub, use **Download raw file** for both files.

To build it yourself, start with an empty text file named `bicycles.abstract`. Add the lines as you go. To try a different claim, put `//` at the start of a line to switch it off. Remove `//` to switch it back on.

## 1. Who serves the customers?

```abstractlang
shop.people::supplier.customers
repair.people::provider.customers
```

Each line is an **affirmative judgment**. In the first line, `shop.people` on the left of `::` is the **concretization** (the specific relationship). On the right, `supplier.customers` is the **abstraction** (the general pattern).

Read the first line in order. The shop supplies bicycles and the people are its customers. In the second line, the repair company provides a service to those same people.

## 2. Did we get the roles backwards?

Keep the first two lines and add this one.

```abstractlang
people.shop::supplier.customers
```

Who supplies the bicycles now? We swapped the names but kept the roles in place. Together, the two sales judgments give each side both roles. That’s an **entanglement**.

For the sale we described, the new line is backwards. Replace it with this one.

```abstractlang
people.shop::customers.supplier
```

Now we’ve reversed both sides. The shop is still the supplier. This says exactly what the first line says, so switch this extra line off.

## 3. Can both directions be right?

```abstractlang
shop.repair::customer.promoter
repair.shop::customer.promoter
```

Read the second role in each line. Get Race promotes the shop by displaying its bikes. The shop promotes Get Race by giving customers its contact details.

That’s another entanglement. This time both claims are true. You could keep both lines, but can you tell which company actually sells the bikes?

Get Race can sell the bikes it displays. General bicycles recommends Get Race to its customers. Switch off both lines above and add these more precise judgments.

```abstractlang
shop.repair::distributor.seller
repair.shop::partner.promoter
```

The first line names the distributor and the seller. The second tells us who promotes whom. The completed example uses these two lines.

## 4. Are they partners?

```abstractlang
repair.shop!partner.partner
```

The `!` says the companies are **not** partners. This is a **negated judgment**. The relationship is **symmetrical** because both sides have the same role. Swapping the companies makes no difference.

Now add the affirmative judgment.

```abstractlang
repair.shop::partner.partner
```

One line says they’re partners and the other says they aren’t. If we mean the same kind of partnership at the same time, that’s a **contradiction**.

Here, the shop recommends Get Race to customers, but the companies aren’t corporate partners. Switch off the affirmative line. Then record how they’re connected.

```abstractlang
shop.repair::head_company.subsidiary
```

General bicycles is the parent company. Get Race is its subsidiary.

## 5. Look at the same companies in two ways

Who owns whom? Who serves whom? Create an **ontology** for each question by choosing the roles you want to follow.

```abstractlang
head_company.subsidiary@corp
```

This line selects `head_company.subsidiary` for the corporate view, `corp`. Each selected abstraction is called a **facet**. Now select the business relationships for `biz`.

```abstractlang
supplier.customers@biz
provider.customers@biz
distributor.seller@biz
partner.promoter@biz
```

1. Save `bicycles.abstract`. In Origami, click **Open** and choose your file.
2. Click **corp**. Follow the link from `shop` to `repair`. Which company owns the other?
3. Click **biz**. Find `people` and follow their two connections. Which company sells the bikes? Which one repairs them?

## 6. Give the diagram familiar names

Add these **attributes** in your text editor.

```abstractlang
repair>title='Get Race'
shop>title='General bicycles'
shop>description='Biggest bicycles distributor'
@corp>title='Corporate'
@biz>title='Business'
distributor.seller>title='redistribution'
```

Save the file and click **Refresh** in Origami. If prompted, select the file again. The two views now read **Corporate** and **Business**.

Open **Business**. Follow **redistribution** from **General bicycles** to **Get Race**. That’s the new title for `distributor.seller`. Which company is the seller?

Your file now has the same active statements as the [completed example](bicycles_complete.abstract).

## 7. Show the subsidiary inside its parent company

1. Switch to **Corporate**. Under **Facets**, find `head_company.subsidiary` and click `<nest`.
2. In **GLOBAL**, only **General bicycles** is visible. Click **God view** to see **Get Race** inside it.
3. Switch back to **GLOBAL**, then click **Save**. If your browser downloads a new copy, open that copy in your text editor.

Look for the new line at the end of the file.

```abstractlang
head_company.subsidiary@corp>mode = '<nest'
```

The `<` points to the left role, `head_company`. Origami draws the subsidiary inside that company. The `@corp` tells you which view uses this setting. Switch to **Business** and check how the two companies appear there.
