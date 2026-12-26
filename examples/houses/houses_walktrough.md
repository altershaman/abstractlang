# Two homes on Willow Lane

## Step 0. Open the start file

1. Download [houses_walktrough_start.abstract](houses_walktrough_start.abstract) or use a copy from this repository.
2. Open the standalone Origami viewer (`origami_std.html`) in your browser. You’ll need the viewer separately from this repository.
3. Click **Open** and select `houses_walktrough_start.abstract`. Open the same file in a text editor so you can compare the judgments with the diagram.

When you click **Save**, your browser may download a new copy. Continue with the most recently saved file in both Origami and your editor.

## Step 1. Taxonomy

Origami opens in **Taxonomy**. Each rectangle represents a relation. The bands connect more abstract relations on the left to more concrete ones on the right.

![The part.whole abstraction connects to the basement, roof and walls of a building.](assets/step1_origami.png)

Find `roof.building::part.whole` in the file. Follow the band from `part.whole` to `roof.building` in the diagram. Can you find the other two judgments?

![The start file contains three judgments about the walls, basement and roof.](assets/step1_abstract.png)

## Step 2. Compose ontology

In the taxonomy, `building` appears three times. How can we see all three parts of a building together?

All three judgments share the abstraction `part.whole`. You can select judgments for an **ontology** by choosing their abstractions. Each abstraction you choose is a **facet** of that ontology.

1. Right-click `part.whole` on the left of the taxonomy.
2. In **Add facet to ontology**, leave **New ontology** selected and enter `buildings` as the name.

   ![Adding part.whole to a new ontology named buildings](assets/step2_dialog.png)

3. Click **Add**. A `buildings` tag appears on `part.whole`.
4. Click the `buildings` tag to open the ontology.

![The walls, basement and roof each connect to the same building through part.whole](assets/step2_origami.png)

Find `roof.building` again. In the taxonomy, it was a single node. Here, `roof` and `building` are two nodes, and `part.whole` labels the edge between them.

5. Click **Save** and open the saved file in your text editor. The three judgments are unchanged. You’ll find one new line at the end.

```abstractlang
part.whole@buildings
```

## Step 3. Selecting ontology mode

In the `buildings` ontology, three edges connect the parts to the building. Can we show the parts inside the building instead?

1. In the control panel, find `part.whole` under **Facets**. Its current mode is **Edge**.
2. Click `nest>`. In **GLOBAL**, you now see only `building`. Where did the parts go?

   ![GLOBAL shows only the building after switching part.whole to nest>](assets/step3_global.png)

3. Click **God view** in the header. You can now see `walls`, `basement` and `roof` inside `building`.

   ![God view shows the walls, basement and roof nested inside the building](assets/step3_god.png)

The `>` in `nest>` points to the side that contains the other. In `part.whole`, the `whole` is on the right. Look at `roof.building` again. The roof is the part, and the building is the whole.

4. Click **Save** and check the last line of the saved file.

```abstractlang
part.whole@buildings>mode = 'nest>'
```

This line sets the display mode for `part.whole` in the `buildings` ontology. When you reopen the file and select `buildings`, Origami remembers the nesting mode and starts in **GLOBAL**. Click **God view** to see the parts again.

## Step 4. Authoring judgments

A roof is **part of** a building. A house is **a kind of** building. How can we express that difference?

### Add a judgment in Origami

1. Click **Taxonomy** in the header and switch to **Commander**.
2. Click **+ Judgment** at the bottom of the screen.
3. Enter `house.building` under **Concretization** and `subclass.class` under **Abstraction**. Check the preview at the bottom of the dialog.

   ![The Add judgment dialog previews house.building::subclass.class](assets/step4_judgment.png)

4. Click **Add judgment**, then **Save**.

### Add a judgment in your text editor

1. Open the file you just saved. If it’s already open, reload it to see the changes from Origami.
2. Find the judgment about the house. Add the second line below it to say that a cottage is also a kind of building.

   ```abstractlang
   house.building::subclass.class
   cottage.building::subclass.class
   ```

3. Save the file in your editor. In Origami, click **Refresh**. If prompted, select the file you just edited.
4. Click `subclass.class` in the middle column. Both `house.building` and `cottage.building` appear on the right.

![Commander shows both concretizations of subclass.class. Only part.whole has a buildings tag.](assets/step4_commander.png)

### Add a facet to the ontology

Look at the middle column again. Only `part.whole` has a `buildings` tag. The two new judgments are in the taxonomy, but how do we include them in `buildings`?

1. Right-click `subclass.class`. In the **Ontology** list, select `buildings`.

   ![Adding subclass.class to the existing buildings ontology](assets/step4_facet.png)

2. Click **Add**, then click the new `buildings` tag on `subclass.class`.
3. Click **God view** to see the parts of the building as well.

![House and cottage connect to building by subclass.class edges. The basement, roof and walls are nested inside building.](assets/step4_origami.png)

The two facets let you see the difference. Follow the edge from `house` to `building` to see a kind of building. Look inside `building` to find its parts.

4. Click **Save**. The new facet adds one line to the file.

```abstractlang
subclass.class@buildings
```

## Step 5. Addresses on Willow Lane

The house is at 120 Willow Lane. The cottage is at 125 Willow Lane. What do the two addresses have in common?

### Follow an abstraction

1. Open the file you saved in Step 4. Below `cottage.building::subclass.class`, add three judgments.

   ```abstractlang
   house.address1::building.location
   cottage.address2::building.location
   building.location::object.spatial
   ```

2. Give each address a `title` attribute. Add these two lines below the judgments.

   ```abstractlang
   address1>title = '120 Willow Lane'
   address2>title = '125 Willow Lane'
   ```

3. Save the file and click **Refresh** in Origami. Open **Taxonomy** and switch to **Commander**.
4. Click `object.spatial` in the middle column, then click `building.location` on the right.

   ![Commander shows object.spatial on the left, building.location in the middle and both homes with their addresses on the right.](assets/step5_address_chain.png)

Read from right to left. The address of a house tells us where a building is. The location of a building tells us where an object is in space. Look at `building.location` again. It’s the abstraction in the first two judgments and the concretization in the third.

### Show the addresses as tags

1. Right-click `building.location` in the middle column. Select `buildings` in the **Ontology** list and click **Add**.
2. Click **buildings** in the header. Each address now has its own node. Can you see where Origami used the two titles?

   ![The house connects to 120 Willow Lane and the cottage to 125 Willow Lane through building.location edges.](assets/step5_address_edges.png)

3. Under **Facets**, find `building.location` and click `tag>`.

   ![The house displays 120 Willow Lane as a tag and the cottage displays 125 Willow Lane.](assets/step5_address_tags.png)

The `>` in `tag>` points to the right side of the relation. In `house.address1`, that’s `address1`. Origami displays its title as a tag on `house`.

4. Click **Save** and check the last two lines of the file.

   ```abstractlang
   building.location@buildings
   building.location@buildings>mode = 'tag>'
   ```

## Step 6. Topics

Bob owns the house at 120 Willow Lane. Alice owns the cottage at 125 Willow Lane. How can we explore each owner’s home separately?

1. Open the file you saved in Step 5. Replace the five judgments from `house.building::subclass.class` through `building.location::object.spatial` with the lines below. Leave the address titles and ontology lines unchanged.

   ```abstractlang
   building.location::object.spatial

   #bob
   bob.house::owner.property
   house.building::subclass.class
   house.address1::building.location

   #alice
   alice.cottage::owner.property
   cottage.building::subclass.class
   cottage.address2::building.location
   ```

A **topic** groups the judgments below its header until the next header or the end of the file. The judgment `bob.house::owner.property` says Bob owns the house. The header `#bob` groups that judgment with two others about his home.

2. Save the file and click **Refresh** in Origami. Open **Taxonomy** and switch to **Commander**.
3. Click `owner.property` in the middle column and open **Topics** in the control panel. You can see both owners on the right.

   ![With topics off, Commander shows bob.house and alice.cottage under owner.property.](assets/step6_owners_both.png)

4. Select **bob**, then click `owner.property` again. Only `bob.house` remains.

   ![The bob topic shows the house as Bob’s property.](assets/step6_owners_bob.png)

5. Click `building.location`. You’ll see `house.address1`. Now uncheck **bob**, select **alice** and click `building.location`. Which address belongs to the cottage?

   ![The alice topic shows cottage.address2 under building.location.](assets/step6_owners_alice.png)

6. Uncheck **alice** and select **out of topics**. You’ll see the four judgments above `#bob`. They describe buildings in general.
7. Select **topics off** to see the whole taxonomy again.

## Step 7. One more ontology

Who owns the home at 125 Willow Lane? Do we need to see the roof, walls and basement to answer that question?

1. In your text editor, add a second ontology at the end of the file. Indent both facets under `@ownership`.

   ```abstractlang
   @ownership
       owner.property
       building.location>mode = 'tag>'
   ```

The two indented lines select the facets of `ownership`. We’ll use `owner.property` to connect each owner to a home and reuse `building.location` to show its address as a tag.

2. Save the file and click **Refresh** in Origami. Leave **topics off** selected so you can see both owners.
3. Click **ownership** in the header. Find the tag **125 Willow Lane** and follow the edge from the cottage back to its owner.

   ![Bob owns the house at 120 Willow Lane. Alice owns the cottage at 125 Willow Lane.](assets/step7_ownership.png)

4. Switch to **buildings** and click **God view**. Which details changed? Which stayed the same?

   ![The buildings ontology shows the parts of a building and keeps the address tags on both homes.](assets/step7_buildings.png)

Both ontologies use the same address judgments. We wrote each address once and chose to show it in both views.

### Remove a facet from one ontology

Do we need street addresses to see how a building is put together? Let’s keep them in `ownership` only.

1. In **buildings**, find `building.location` under **Facets** and click **Remove**. Check that the dialog names `buildings`.

   ![The dialog confirms that building.location will be removed from buildings.](assets/step7_remove_location.png)

2. Click **Remove** to confirm. The address tags disappear from the house and the cottage.
3. Click **Save**, then switch to **ownership**. Both homes still show their addresses.

Look at the saved file. The two lines beginning with `building.location@buildings` are gone. The address judgments, their titles and the `@ownership` block are unchanged.

Compare your saved file with the [completed walkthrough](houses_walktrough_complete.abstract). In `buildings` you can explore the parts and kinds of buildings. In `ownership` you can see who owns each home and where it is.

## Further reading

Continue with the [core language specification](../../docs/core.md) to explore [negation](../../docs/core.md#polarity) and [domains and nested topics](../../docs/core.md#domains-topics-and-ontologies). The [shorthand guide](../../docs/sugar.md#ontology-blocks) explains the indented `@ownership` block.
