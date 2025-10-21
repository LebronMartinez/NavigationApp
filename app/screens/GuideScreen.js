import React from "react";

import { View, Text, Button, StyleSheet, ScrollView } from "react-native";


export default function GuideScreen({ navigation }) {

	return (

<ScrollView contentContainerStyle={styles.container}>

<View style={styles.content}>

{/* Header */}

<View style={styles.header}>

<Text style={styles.title}>How to use Pathfinder</Text>

<Text style={styles.subtitle}>

Pathfinder is a user-friendly app designed to help you navigate

around campus with ease.

</Text>

<Text style={styles.subtitle}>

Here's a quick guide to get you started:

</Text>

</View>


{/* Section 1 - Campus Maps */}

<View style={[styles.section, styles.mapsSection]}>

<Text style={styles.sectionTitle}>How to use the map</Text>

<Text style={styles.text}>

Use the search bar to find your respective campus (Windermere or Mokoia).{"\n"}

Follow the interactive map to locate buildings, classrooms, and key facilities.

</Text>

</View>


{/* Section 2 - Class Locations */}

<View style={[styles.section, styles.classSection]}>

<Text style={styles.sectionTitle}>How to see class locations</Text>

<Text style={styles.text}>

Use the burger menu on top left of you phone and navigate to "Campus Buildings".{"\n"}From there, you'll be able to find what classes are being taught in each building block.

</Text>

</View>


{/* Section 3 - Events removed */}
{/* Events feature removed from this build. */}


{/* Footer */}

<Text style={styles.footer}>

Pathfinder makes it easier to find your way and stay connected.

</Text>


{/* Button (default style like in first code) */}

<Button

title="Back to Map"

color="#007A33"

onPress={() => navigation.goBack()}

/>

</View>

</ScrollView>

);}


const styles = StyleSheet.create({

container: {

backgroundColor: "#F9F9F9",

flexGrow: 1,

justifyContent: "center",

alignItems: "center",

padding: 20,

},

content: {

width: "100%",

maxWidth: 600,

},

header: {

padding: 20,

alignItems: "center",

backgroundColor: "#FFF",

marginBottom: 20,

borderRadius: 10,

},

title: {

fontSize: 30,

fontWeight: "bold",

color: "#007A33",

textAlign: "center",

marginBottom: 8,

},subtitle: {

fontSize: 16,

color: "#666",

textAlign: "center",

lineHeight: 22,

},

section: {

padding: 20,

marginBottom: 15,

borderRadius: 10,

},

mapsSection: {

backgroundColor: "#E8F5E9",

},

classSection: {

backgroundColor: "#FFF3E0",

},
/* eventsSection removed */

sectionTitle: {

fontSize: 20,

fontWeight: "700",

color: "#007A33",

marginBottom: 6,

},

text: {

fontSize: 16,color: "#333",

lineHeight: 22,

},

footer: {

fontSize: 14,

color: "#555",

textAlign: "center",

marginVertical: 20,

paddingHorizontal: 20,

},

});