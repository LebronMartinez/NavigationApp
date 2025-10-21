import React from 'react';

import { View, Text, Button, StyleSheet, ScrollView } from 'react-native';


export default function DetailsScreen({ navigation }) {

	return (

<ScrollView contentContainerStyle={styles.container}>

<Text style={styles.title}>Welcome to Pathfinder</Text>

<Text style={styles.subtitle}>

Your navigation guide for Toi Ohomai Windermere & Mokoia Campuses

</Text>


<View style={styles.section}>

<Text style={styles.sectionTitle}>📍 Campus Maps</Text>

<Text style={styles.text}>

Explore interactive maps of both Windermere and Mokoia campuses.

Easily find buildings, classrooms, and key facilities.

</Text>

</View>


<View style={styles.section}>

<Text style={styles.sectionTitle}>🏫 Class Locations</Text>

<Text style={styles.text}>

Check what classes are being taught in each building,

so you'll always know where to go.

</Text>

</View>


{/* Events section removed */}


<Text style={styles.footer}>

Pathfinder makes it easier to find your way and stay connected.

</Text>


<Button

title="Back to Map"

color="#007A33"

onPress={() => navigation.goBack()}

/>

</ScrollView>

);

}


const styles = StyleSheet.create({

container: {

padding: 20,

backgroundColor: '#F9F9F9',

flexGrow: 1,

justifyContent: 'center',

},

title: {

fontSize: 28,

fontWeight: 'bold',

color: '#007A33',

textAlign: 'center',

marginBottom: 10,
},

subtitle: {

fontSize: 16,

color: '#555',

textAlign: 'center',

marginBottom: 20,

},

section: {

marginBottom: 25,

backgroundColor: '#FFF',

padding: 15,

borderRadius: 12,

shadowColor: '#000',

shadowOpacity: 0.1,

shadowRadius: 5,

elevation: 2,

},

sectionTitle: {

fontSize: 20,

fontWeight: '600',

color: '#C69214',

marginBottom: 5,

},

text: {

fontSize: 16,

color: '#333',

lineHeight: 22,

},

footer: {

fontSize: 14,

color: '#666',

textAlign: 'center',

marginBottom: 20,

marginTop: 10,

},

});

